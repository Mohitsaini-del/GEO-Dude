"""GEE terrain extraction for all states:
Assam, Himachal Pradesh, Uttarakhand, Arunachal Pradesh, Rajasthan, Jammu & Kashmir.
Exports CSVs to Google Drive.
"""
import ee

PROJECT = "floodwatch-india-515218"
ee.Initialize(project=PROJECT)

REGIONS = {
    "assam":     ee.Geometry.Rectangle([93.5, 26.5, 94.5, 27.3]),
    "hp":        ee.Geometry.Rectangle([75.5, 30.4, 79.0, 33.5]),
    "uk":        ee.Geometry.Rectangle([77.5, 28.7, 81.1, 31.5]),
    "arunachal": ee.Geometry.Rectangle([91.5, 26.5, 97.5, 29.5]),
    "rajasthan": ee.Geometry.Rectangle([69.5, 23.5, 78.0, 30.5]),
    "jk":        ee.Geometry.Rectangle([73.5, 32.5, 77.5, 35.5]),
}

srtm       = ee.Image("USGS/SRTMGL1_003")
slope      = ee.Terrain.slope(srtm)
jrc        = ee.Image("JRC/GSW1_4/GlobalSurfaceWater")
occurrence = jrc.select("occurrence").unmask(0)

for region_name, aoi in REGIONS.items():
    features = ee.Image.cat([
        srtm.select("elevation"),
        slope.rename("slope"),
        occurrence.rename("hist_water_freq"),
    ]).clip(aoi)

    samples = features.sample(
        region=aoi, scale=5000, numPixels=500, seed=42, geometries=True
    )
    samples = samples.map(lambda f: f.set({
        "lon":    f.geometry().coordinates().get(0),
        "lat":    f.geometry().coordinates().get(1),
        "region": region_name,
    }))

    ee.batch.Export.table.toDrive(
        collection=samples,
        description=f"terrain_{region_name}",
        fileFormat="CSV",
        selectors=["lon", "lat", "elevation", "slope", "hist_water_freq", "region"],
    ).start()
    print(f"✓ Export task started for {region_name}")

print("\nMonitor at: https://code.earthengine.google.com/tasks")
