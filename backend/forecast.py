"""Real-time rainfall forecast from Open-Meteo API (free, no key needed).

Speed optimisation: instead of calling the API once per terrain point (~500 calls),
we sample a sparse 5×5 grid of "weather anchor" points, fetch those in parallel
(25 calls total), then interpolate rainfall onto all terrain points using
inverse-distance weighting. This keeps first-load time under ~10 seconds.

Results are cached for 1 hour.
"""
import time
import requests
import numpy as np
import pandas as pd
from datetime import datetime, timedelta
from concurrent.futures import ThreadPoolExecutor, as_completed
from backend.places import get_nearest_area_info

CACHE: dict = {}      # { region: {"geojson": [...], "ts": float} }
CACHE_TTL = 3600      # 1 hour
MAX_WORKERS = 25      # one thread per anchor point
ANCHOR_STEPS = 5      # 5×5 = 25 anchor points per region

FEATURES = ["rain_7d", "rain_30d", "elevation", "slope", "hist_water_freq"]
CLASSES  = ["low", "moderate", "high"]


def _fetch_rain_one(lat: float, lon: float) -> tuple:
    """Fetch (lat, lon, rain_7d_forecast_mm, rain_30d_past_mm) for ONE point."""
    today     = datetime.utcnow().date()
    start_30d = today - timedelta(days=30)
    try:
        r7 = requests.get(
            "https://api.open-meteo.com/v1/forecast",
            params={"latitude": lat, "longitude": lon,
                    "daily": "precipitation_sum", "forecast_days": 7,
                    "timezone": "Asia/Kolkata"},
            timeout=15,
        ).json()
        rain_7d = sum(x for x in r7.get("daily", {}).get("precipitation_sum", []) if x)

        r30 = requests.get(
            "https://archive-api.open-meteo.com/v1/archive",
            params={"latitude": lat, "longitude": lon,
                    "start_date": str(start_30d), "end_date": str(today),
                    "daily": "precipitation_sum", "timezone": "Asia/Kolkata"},
            timeout=15,
        ).json()
        rain_30d = sum(x for x in r30.get("daily", {}).get("precipitation_sum", []) if x)
    except Exception:
        rain_7d, rain_30d = 0.0, 0.0

    return lat, lon, rain_7d, rain_30d


def _make_anchor_grid(terrain_df: pd.DataFrame) -> list[tuple]:
    """Build a sparse ANCHOR_STEPS × ANCHOR_STEPS grid covering the region bbox."""
    lats = np.linspace(terrain_df.lat.min(), terrain_df.lat.max(), ANCHOR_STEPS)
    lons = np.linspace(terrain_df.lon.min(), terrain_df.lon.max(), ANCHOR_STEPS)
    return [(lat, lon) for lat in lats for lon in lons]


def _idw_interpolate(query_lats, query_lons, anchor_lats, anchor_lons,
                     values, power=2) -> np.ndarray:
    """Inverse-distance weighting: fast numpy broadcast version."""
    ql = np.array(query_lats)[:, None]
    qo = np.array(query_lons)[:, None]
    al = np.array(anchor_lats)[None, :]
    ao = np.array(anchor_lons)[None, :]
    dist = np.sqrt((ql - al) ** 2 + (qo - ao) ** 2) + 1e-10
    w    = 1.0 / dist ** power
    return (w * np.array(values)[None, :]).sum(axis=1) / w.sum(axis=1)


def _build_grid(terrain_df: pd.DataFrame, model) -> list:
    """
    1. Fetch rainfall at ~25 anchor points (parallel).
    2. Interpolate to all terrain points (instant).
    3. Run ML model and return GeoJSON.
    """
    anchors = _make_anchor_grid(terrain_df)
    rain_map: dict = {}

    with ThreadPoolExecutor(max_workers=MAX_WORKERS) as ex:
        futures = {ex.submit(_fetch_rain_one, lat, lon): (lat, lon)
                   for lat, lon in anchors}
        for fut in as_completed(futures):
            lat, lon, r7, r30 = fut.result()
            rain_map[(lat, lon)] = (r7, r30)

    # Interpolate
    a_lats  = [k[0] for k in rain_map]
    a_lons  = [k[1] for k in rain_map]
    a_r7    = [v[0] for v in rain_map.values()]
    a_r30   = [v[1] for v in rain_map.values()]

    df = terrain_df.copy()
    df["rain_7d"]  = _idw_interpolate(df.lat, df.lon, a_lats, a_lons, a_r7)
    df["rain_30d"] = _idw_interpolate(df.lat, df.lon, a_lats, a_lons, a_r30)
    df = df.dropna()

    df["risk_idx"] = model.predict(df[FEATURES])

    features = []
    for row in df.itertuples():
        r_name = getattr(row, "region", None)
        area_info = get_nearest_area_info(row.lat, row.lon, r_name)
        features.append({
            "type": "Feature",
            "properties": {
                "risk":         CLASSES[int(row.risk_idx)],
                "rain_7d":      round(row.rain_7d, 1),
                "rain_30d":     round(row.rain_30d, 1),
                "elevation":    round(row.elevation, 1),
                "slope":        round(float(getattr(row, "slope", 0.0)), 1),
                "area":         area_info["area"],
                "sub_area":     area_info["sub_area"],
                "district":     area_info["district"],
                "nearest_town": area_info["nearest_town"],
                "distance_km":  area_info["distance_km"],
            },
            "geometry": {"type": "Point", "coordinates": [row.lon, row.lat]},
        })
    return features


def get_forecast_grid(region: str, terrain_df: pd.DataFrame, model) -> list:
    """Return cached-or-fresh GeoJSON feature list for the given region."""
    cached = CACHE.get(region)
    if cached and (time.time() - cached["ts"]) < CACHE_TTL:
        return cached["geojson"]
    sub    = terrain_df[terrain_df["region"] == region].copy()
    result = _build_grid(sub, model)
    CACHE[region] = {"geojson": result, "ts": time.time()}
    return result


def cache_age_seconds(region: str) -> int | None:
    cached = CACHE.get(region)
    return int(time.time() - cached["ts"]) if cached else None
