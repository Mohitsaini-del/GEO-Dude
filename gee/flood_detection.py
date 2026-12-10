"""Sentinel-1 flood detection + feature extraction (Google Earth Engine)."""
import ee

PROJECT = "floodwatch-india-515218"

ee.Initialize(project=PROJECT)

AOI = ee.Geometry.Rectangle([93.5, 26.5, 94.5, 27.3])
PRE = ("2022-05-01", "2022-05-31")        # before flood
POST = ("2022-06-15", "2022-06-30")       # during flood
RAIN_END = "2022-06-20"                   # rainfall accumulated up to this date

def s1_median(start, end):
    col = (ee.ImageCollection("COPERNICUS/S1_GRD")
           .filterBounds(AOI).filterDate(start, end)
           .filter(ee.Filter.eq("instrumentMode", "IW"))
           .filter(ee.Filter.listContains("transmitterReceiverPolarisation", "VV"))
           .filter(ee.Filter.eq("orbitProperties_pass", "DESCENDING"))
           .select("VV"))
    return col.median().focal_median(50, "circle", "meters").clip(AOI)  # speckle reduction

before, after = s1_median(*PRE), s1_median(*POST)
diff = after.subtract(before)                       # dB change

srtm = ee.Image("USGS/SRTMGL1_003")
slope = ee.Terrain.slope(srtm)
jrc = ee.Image("JRC/GSW1_4/GlobalSurfaceWater")
permanent_water = jrc.select("occurrence").gt(80)

# Water = dark in post image AND strong drop vs. before; remove steep terrain & permanent water
flood = (after.lt(-16).And(diff.lt(-3))
         .And(slope.lt(5)).And(permanent_water.Not())
         .selfMask().rename("flood"))

# Rainfall (IMERG half-hourly mm/hr -> mm)
def rain_sum(days):
    end = ee.Date(RAIN_END)
    return (ee.ImageCollection("NASA/GPM_L3/IMERG_V07").select("precipitation")
            .filterDate(end.advance(-days, "day"), end).sum().multiply(0.5))

occurrence = jrc.select("occurrence").unmask(0)
label = (ee.Image(0)
         .where(occurrence.gt(0).And(occurrence.lte(80)), 1)   # historical seasonal water
         .where(flood.unmask(0).eq(1), 2)                      # flooded in this event
         .rename("risk_label"))

features = ee.Image.cat([
    rain_sum(7).rename("rain_7d"), rain_sum(30).rename("rain_30d"),
    srtm.select("elevation"), slope.rename("slope"),
    occurrence.rename("hist_water_freq"), label,
]).clip(AOI)

samples = features.sample(region=AOI, scale=1000, numPixels=8000, seed=1, geometries=True)
samples = samples.map(lambda f: f.set({"lon": f.geometry().coordinates().get(0),
                                       "lat": f.geometry().coordinates().get(1)}))

ee.batch.Export.table.toDrive(
    collection=samples, description="grid_features", fileFormat="CSV",
    selectors=["lon", "lat", "rain_7d", "rain_30d", "elevation", "slope", "hist_water_freq", "risk_label"]).start()

polys = flood.reduceToVectors(geometry=AOI, scale=100, maxPixels=1e10, bestEffort=True)
ee.batch.Export.table.toDrive(collection=polys, description="flood_extent", fileFormat="GeoJSON").start()
print("Export tasks started - check https://code.earthengine.google.com/tasks")
