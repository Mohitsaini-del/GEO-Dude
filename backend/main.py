import json, os
import joblib, pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

ROOT     = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FEATURES = ["rain_7d", "rain_30d", "elevation", "slope", "hist_water_freq"]
CLASSES  = ["low", "moderate", "high"]

REGION_META = {
    "hp":         {"label": "Himachal Pradesh",   "center": [31.9,  77.1],  "zoom": 8},
    "uk":         {"label": "Uttarakhand",        "center": [30.3,  79.0],  "zoom": 8},
    "jk":         {"label": "Jammu & Kashmir",    "center": [33.7,  75.1],  "zoom": 7},
    "ladakh":     {"label": "Ladakh",             "center": [34.15, 77.58], "zoom": 7},
    "punjab":     {"label": "Punjab",             "center": [31.15, 75.34], "zoom": 8},
    "haryana":    {"label": "Haryana",            "center": [29.06, 76.09], "zoom": 8},
    "delhi":      {"label": "Delhi (NCT)",        "center": [28.70, 77.10], "zoom": 10},
    "chandigarh": {"label": "Chandigarh",         "center": [30.73, 76.78], "zoom": 11},
    "up":         {"label": "Uttar Pradesh",      "center": [26.85, 80.95], "zoom": 7},
    "rajasthan":  {"label": "Rajasthan",          "center": [26.9,  73.8],  "zoom": 6},
    "assam":      {"label": "Assam",              "center": [26.9,  94.0],  "zoom": 8},
    "arunachal":  {"label": "Arunachal Pradesh",  "center": [28.2,  94.7],  "zoom": 7},
}

app = FastAPI(title="FloodWatch India API")
app.add_middleware(
    CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"]
)

# ── Load ML Model ─────────────────────────────────────────────────────────────
def _load_model():
    mp = os.path.join(ROOT, "ml", "model.joblib")
    if os.path.exists(mp):
        try:
            return joblib.load(mp)
        except Exception as exc:
            print(f"joblib.load failed ({exc}); training RandomForestClassifier from grid_features.csv")

    csv_path = os.path.join(ROOT, "data", "grid_features.csv")
    if not os.path.exists(csv_path):
        raise RuntimeError("Run `python ml/train_model.py` first.")
    from sklearn.ensemble import RandomForestClassifier
    df = pd.read_csv(csv_path).dropna()
    clf = RandomForestClassifier(
        n_estimators=150, class_weight="balanced", n_jobs=1, random_state=42
    )
    clf.fit(df[FEATURES], df["risk_label"])
    return clf

model = _load_model()

# ── Load All Terrain Files ────────────────────────────────────────────────────
SUPPORTED_REGIONS = [
    "hp", "uk", "jk", "ladakh", "punjab", "haryana", "delhi", "chandigarh", "up",
    "rajasthan", "assam", "arunachal"
]

def _load_terrain() -> pd.DataFrame | None:
    frames = []
    for region in SUPPORTED_REGIONS:
        p = os.path.join(ROOT, "data", f"terrain_{region}.csv")
        if os.path.exists(p):
            df = pd.read_csv(p).dropna()
            df["region"] = region
            frames.append(df)
    return pd.concat(frames, ignore_index=True) if frames else None

terrain_df = _load_terrain()

from backend.forecast import get_forecast_grid, cache_age_seconds
from backend.landslide import analyze_route, get_all_hotspots
from backend.drought import get_drought_grid
from backend.intelligence import get_location_intelligence


# ── Endpoints ─────────────────────────────────────────────────────────────────

@app.get("/api/health")
def health():
    return {
        "status": "ok",
        "available_regions": [] if terrain_df is None
                             else terrain_df["region"].unique().tolist(),
    }

@app.get("/api/regions")
def regions():
    if terrain_df is None:
        return []
    avail = [r for r in SUPPORTED_REGIONS if r in terrain_df["region"].values]
    return [{"id": r, **REGION_META[r]} for r in avail if r in REGION_META]


# Historical Assam SAR flood extent polygon (still available if requested)
@app.get("/api/flood-extent")
def flood_extent():
    p = os.path.join(ROOT, "data", "flood_extent.geojson")
    if not os.path.exists(p):
        raise HTTPException(404, "flood_extent.geojson not found")
    return json.load(open(p))


@app.get("/api/predict")
def predict(rain_7d: float, rain_30d: float, elevation: float,
            slope: float, hist_water_freq: float = 0):
    X     = pd.DataFrame([[rain_7d, rain_30d, elevation, slope, hist_water_freq]], columns=FEATURES)
    proba = model.predict_proba(X)[0]
    return {
        "risk": CLASSES[int(proba.argmax())],
        "probabilities": {
            CLASSES[int(c)]: round(float(p), 3)
            for c, p in zip(model.classes_, proba)
        },
    }


# ── Real-Time Forecast Grid for ANY State ────────────────────────────────────

@app.get("/api/forecast-grid")
def forecast_grid(region: str):
    if region not in SUPPORTED_REGIONS:
        raise HTTPException(400, f"Unsupported region. Choose from: {SUPPORTED_REGIONS}")
    if terrain_df is None or region not in terrain_df["region"].values:
        raise HTTPException(503, f"Terrain data for {region} (terrain_{region}.csv) not found in data/ folder.")

    features = get_forecast_grid(region, terrain_df, model)
    age      = cache_age_seconds(region)
    return {
        "type": "FeatureCollection",
        "features": features,
        "meta": {
            "region":        region,
            "live":          True,
            "cache_age_sec": age,
            "source":        "Open-Meteo 7-day Live Forecast + GEE Terrain Risk Assessment",
        },
    }


@app.get("/api/india-political-map")
def india_political_map():
    """Return complete India political map boundaries (all states & union territories)."""
    p = os.path.join(ROOT, "data", "boundaries", "india_states_all.geojson")
    if not os.path.exists(p):
        raise HTTPException(404, "India states map file not found")
    return json.load(open(p, encoding="utf-8"))


@app.get("/api/state-boundary")
def state_boundary(region: str):
    """Return official boundary GeoJSON polygon for a state."""
    p = os.path.join(ROOT, "data", "boundaries", f"{region}_boundary.geojson")
    if not os.path.exists(p):
        raise HTTPException(404, f"Boundary for {region} not found")
    return json.load(open(p, encoding="utf-8"))


# ── Landslide Hotspots & Route Safety Endpoints ──────────────────────────────

@app.get("/api/landslide-hotspots")
def landslide_hotspots():
    """Return historical landslide hotspots across Himachal & Uttarakhand."""
    return get_all_hotspots()

@app.get("/api/route-safety")
def route_safety(origin: str, destination: str):
    """
    Check driving route between origin and destination, assess landslide safety along
    each alternative route, and recommend the safest corridor.
    """
    result = analyze_route(origin, destination)
    if "error" in result:
        raise HTTPException(400, result["error"])
    return result


# ── Drought Prediction Endpoints ─────────────────────────────────────────────

@app.get("/api/drought-grid")
def drought_grid(region: str):
    """
    Return comprehensive agricultural & meteorological drought risk predictions,
    soil moisture deficit, evaporative stress (ET0), and dry spell indices.
    """
    if region not in SUPPORTED_REGIONS:
        raise HTTPException(400, f"Unsupported region. Choose from: {SUPPORTED_REGIONS}")
    if terrain_df is None or region not in terrain_df["region"].values:
        raise HTTPException(503, f"Terrain data for {region} not available")

    return get_drought_grid(region, terrain_df)


# ── Location Intelligence Endpoint (Any Searched Place) ──────────────────────

@app.get("/api/location-intelligence")
def location_intelligence(lat: float, lon: float, name: str = "Location", full_name: str = ""):
    """
    Return comprehensive multi-hazard assessment for ANY coordinate in India:
    - Live Weather & 7-Day Day-by-Day Forecast
    - Flood & Inundation ML Risk Level + Probabilities
    - Drought Severity Index (DSI) + Soil Moisture Deficit
    - Mountain Landslide Proximity
    """
    return get_location_intelligence(lat, lon, name, full_name, model)

