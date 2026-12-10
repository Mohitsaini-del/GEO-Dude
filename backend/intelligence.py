"""Unified Location Intelligence Engine.
Computes for ANY searched place across India:
1. Live Weather & 7-Day Forecast (Temperature, Humidity, Wind, Precipitation, Condition)
2. Machine-Learned Flood & Inundation Risk Assessment
3. Soil Moisture & Drought Severity Index (DSI)
4. Mountain Landslide Zone Proximity
"""
import requests
import numpy as np
import pandas as pd
from datetime import datetime, timedelta
from backend.drought import calculate_drought_severity
from backend.landslide import HISTORICAL_HOTSPOTS, get_elevation_profile

WMO_WEATHER_MAP = {
    0: ("Clear Sky", "☀️"),
    1: ("Mainly Clear", "🌤️"),
    2: ("Partly Cloudy", "⛅"),
    3: ("Overcast", "☁️"),
    45: ("Foggy", "🌫️"),
    48: ("Rime Fog", "🌫️"),
    51: ("Light Drizzle", "🌦️"),
    53: ("Moderate Drizzle", "🌦️"),
    55: ("Dense Drizzle", "🌧️"),
    56: ("Freezing Drizzle", "🌧️"),
    61: ("Slight Rain", "🌦️"),
    63: ("Moderate Rain", "🌧️"),
    65: ("Heavy Rain", "⛈️"),
    66: ("Freezing Rain", "🌧️"),
    71: ("Slight Snowfall", "🌨️"),
    73: ("Moderate Snowfall", "❄️"),
    75: ("Heavy Snowfall", "❄️"),
    77: ("Snow Grains", "❄️"),
    80: ("Rain Showers", "🌦️"),
    81: ("Moderate Showers", "🌧️"),
    82: ("Violent Rain Showers", "⛈️"),
    85: ("Snow Showers", "🌨️"),
    86: ("Heavy Snow Showers", "❄️"),
    95: ("Thunderstorm", "⛈️"),
    96: ("Thunderstorm with Hail", "⛈️"),
    99: ("Heavy Thunderstorm with Hail", "⛈️"),
}

CACHE_INTEL = {}
CACHE_TTL = 900  # 15 minutes cache for weather/risk

def get_location_intelligence(lat: float, lon: float, name: str = "Location", full_name: str = "", model = None) -> dict:
    """Assess real-time weather, flood probability, and drought severity for a specific coordinate."""
    cache_key = f"{round(lat, 3)}_{round(lon, 3)}"
    now = datetime.utcnow()

    if cache_key in CACHE_INTEL:
        cached_time, cached_val = CACHE_INTEL[cache_key]
        if (now - cached_time).total_seconds() < CACHE_TTL:
            cached_val["location"]["name"] = name or cached_val["location"]["name"]
            if full_name:
                cached_val["location"]["full_name"] = full_name
            return cached_val

    today = now.date()
    start_30d = today - timedelta(days=30)

    # 1. Fetch live Open-Meteo current + 7-day forecast
    try:
        r_forecast = requests.get(
            "https://api.open-meteo.com/v1/forecast",
            params={
                "latitude": lat,
                "longitude": lon,
                "current": "temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,wind_direction_10m,surface_pressure",
                "daily": "precipitation_sum,precipitation_probability_max,temperature_2m_max,temperature_2m_min,weather_code,et0_fao_evapotranspiration",
                "hourly": "soil_moisture_0_to_1cm,soil_moisture_1_to_3cm",
                "forecast_days": 7,
                "timezone": "Asia/Kolkata"
            },
            timeout=8
        ).json()
    except Exception:
        r_forecast = {}

    current_data = r_forecast.get("current", {})
    daily_data = r_forecast.get("daily", {})
    hourly_data = r_forecast.get("hourly", {})

    # Weather Code & Condition
    w_code = int(current_data.get("weather_code", 0))
    cond_text, cond_icon = WMO_WEATHER_MAP.get(w_code, ("Fair", "☀️"))

    temp_curr = float(current_data.get("temperature_2m", 22.0))
    feels_like = float(current_data.get("apparent_temperature", temp_curr))
    humidity = int(current_data.get("relative_humidity_2m", 55))
    wind_kmh = float(current_data.get("wind_speed_10m", 8.0))
    precip_now = float(current_data.get("precipitation", 0.0))
    pressure = float(current_data.get("surface_pressure", 1012.0))

    # 7-Day Precipitation & Daily Breakdown
    d_rain = daily_data.get("precipitation_sum", [0.0] * 7)
    d_prob = daily_data.get("precipitation_probability_max", [10] * 7)
    d_tmax = daily_data.get("temperature_2m_max", [24.0] * 7)
    d_tmin = daily_data.get("temperature_2m_min", [14.0] * 7)
    d_codes = daily_data.get("weather_code", [0] * 7)
    d_et0 = daily_data.get("et0_fao_evapotranspiration", [3.5] * 7)

    rain_7d = float(round(sum(float(x) for x in d_rain if x is not None), 1))
    rain_24h = float(round(float(d_rain[0]) if d_rain and d_rain[0] is not None else precip_now, 1))
    et0_7d = float(round(sum(float(x) for x in d_et0 if x is not None), 1))

    # Build 7-Day Timeline Cards
    daily_timeline = []
    days_labels = ["Today", "Tomorrow", "Day 3", "Day 4", "Day 5", "Day 6", "Day 7"]
    for i in range(len(d_rain)):
        c_code = int(d_codes[i] if i < len(d_codes) else 0)
        c_desc, c_ico = WMO_WEATHER_MAP.get(c_code, ("Fair", "☀️"))
        daily_timeline.append({
            "day": days_labels[i] if i < len(days_labels) else f"Day {i+1}",
            "date": str(today + timedelta(days=i)),
            "rain_mm": float(round(float(d_rain[i] or 0.0), 1)),
            "rain_prob_pct": int(d_prob[i] or 0) if i < len(d_prob) else 0,
            "temp_max": float(round(float(d_tmax[i] or 22.0), 1)) if i < len(d_tmax) else 22.0,
            "temp_min": float(round(float(d_tmin[i] or 14.0), 1)) if i < len(d_tmin) else 14.0,
            "condition": str(c_desc),
            "icon": str(c_ico)
        })

    # 2. Historical 30-Day Rainfall & Dry Streak
    try:
        r_archive = requests.get(
            "https://archive-api.open-meteo.com/v1/archive",
            params={
                "latitude": lat,
                "longitude": lon,
                "start_date": str(start_30d),
                "end_date": str(today),
                "daily": "precipitation_sum",
                "timezone": "Asia/Kolkata"
            },
            timeout=8
        ).json()
        past_rain_vals = r_archive.get("daily", {}).get("precipitation_sum", [])
        rain_30d = float(round(sum(float(x) for x in past_rain_vals if x is not None), 1))

        dry_streak = 0
        for p in reversed(past_rain_vals):
            if p is not None and float(p) < 1.0:
                dry_streak += 1
            else:
                break
    except Exception:
        rain_30d = 12.0
        dry_streak = 8

    dry_streak = int(dry_streak)

    # 3. Soil Moisture
    sm_0_1 = [float(x) for x in hourly_data.get("soil_moisture_0_to_1cm", []) if x is not None]
    sm_1_3 = [float(x) for x in hourly_data.get("soil_moisture_1_to_3cm", []) if x is not None]
    soil_moist_raw = float(np.mean(sm_0_1[:24] + sm_1_3[:24])) if (sm_0_1 or sm_1_3) else 0.18
    soil_moisture_pct = float(round(soil_moist_raw * 100, 1))

    # 4. Elevation & Slope
    elev_arr = get_elevation_profile([lat], [lon])
    elevation_m = int(elev_arr[0]) if elev_arr else 450
    # Slope proxy based on elevation changes within 2km
    nearby_elev = get_elevation_profile([lat + 0.015], [lon + 0.015])
    slope_deg = float(round(min(45.0, abs(elevation_m - (nearby_elev[0] if nearby_elev else elevation_m)) / 20.0), 1))

    # 5. Flood Risk ML Prediction
    flood_risk = "low"
    flood_probs = {"low": 0.85, "moderate": 0.12, "high": 0.03}
    if model is not None:
        try:
            X = pd.DataFrame([[rain_7d, rain_30d, elevation_m, slope_deg, 0.0]],
                             columns=["rain_7d", "rain_30d", "elevation", "slope", "hist_water_freq"])
            p_arr = model.predict_proba(X)[0]
            flood_probs = {
                "low": float(round(float(p_arr[0]), 3)),
                "moderate": float(round(float(p_arr[1]), 3)),
                "high": float(round(float(p_arr[2]), 3))
            }
            pred_idx = int(p_arr.argmax())
            raw_cls = model.classes_[pred_idx]
            cls_map = {0: "low", 1: "moderate", 2: "high", "0": "low", "1": "moderate", "2": "high", "low": "low", "moderate": "moderate", "high": "high"}
            flood_risk = cls_map.get(raw_cls, cls_map.get(str(raw_cls), "low"))
        except Exception:
            flood_risk = "high" if rain_7d > 60 else "moderate" if rain_7d > 25 else "low"

    # Contextual Flood Advisory
    if flood_risk == "high" or rain_24h > 45:
        flood_advisory = "CRITICAL INUNDATION RISK: High probability of flash flooding and swollen water channels. Avoid river banks and low-lying nullahs."
    elif flood_risk == "moderate" or rain_7d > 35:
        flood_advisory = "MODERATE WATCH: Elevated soil saturation. Moderate runoff possible in natural drains during heavy showers."
    else:
        flood_advisory = "NORMAL FLOW: Water channels operating within safe carrying capacity. Flash flood probability is low."

    # 6. Drought Assessment (DSI)
    dsi_score, drought_level, drought_desc = calculate_drought_severity(
        rain_30d, rain_7d, et0_7d, soil_moist_raw, dry_streak, elevation_m
    )
    dsi_score = float(round(float(dsi_score), 1))
    net_balance_mm = float(round(rain_7d - et0_7d, 1))

    # Agronomic Advisory
    if drought_level in ["EXTREME", "SEVERE"]:
        drought_advisory = f"Severe agricultural moisture stress. Soil moisture is low ({soil_moisture_pct}%). Priority irrigation and moisture conservation mulching advised."
    elif drought_level == "MODERATE":
        drought_advisory = f"Moderate moisture deficit (Net: {net_balance_mm}mm). Light supplemental watering recommended for standing crops."
    else:
        drought_advisory = f"Hydrological balance favorable (Net: {net_balance_mm}mm). Soil moisture ({soil_moisture_pct}%) is adequate for current agronomic requirements."

    # 7. Landslide Hotspot Proximity
    nearest_hp = None
    min_dist = float("inf")
    for hp in HISTORICAL_HOTSPOTS:
        dist = float(np.sqrt((hp["lat"] - lat)**2 + (hp["lon"] - lon)**2) * 111.0)
        if dist < min_dist:
            min_dist = dist
            nearest_hp = {
                "name": str(hp["name"]),
                "highway": str(hp["highway"]),
                "danger_level": str(hp["danger_level"]),
                "distance_km": float(round(dist, 1)),
                "incidents": int(hp["incidents"]),
                "description": str(hp.get("desc", hp.get("description", "")))
            }

    landslide_info = nearest_hp if min_dist <= 35.0 else None

    result = {
        "location": {
            "name": str(name),
            "full_name": str(full_name or name),
            "lat": float(round(lat, 4)),
            "lon": float(round(lon, 4)),
            "elevation_m": int(elevation_m),
            "slope_deg": float(slope_deg)
        },
        "weather": {
            "current": {
                "temp_c": float(round(temp_curr, 1)),
                "feels_like_c": float(round(feels_like, 1)),
                "humidity_pct": int(humidity),
                "wind_kmh": float(round(wind_kmh, 1)),
                "pressure_hpa": float(round(pressure, 1)),
                "precipitation_now_mm": float(round(precip_now, 1)),
                "condition": str(cond_text),
                "icon": str(cond_icon)
            },
            "daily_7d": daily_timeline
        },
        "flood": {
            "risk": str(flood_risk),
            "probabilities": flood_probs,
            "rain_7d_mm": float(rain_7d),
            "rain_24h_mm": float(rain_24h),
            "rain_30d_mm": float(rain_30d),
            "advisory": str(flood_advisory)
        },
        "drought": {
            "dsi_score": float(dsi_score),
            "level": str(drought_level),
            "description": str(drought_desc),
            "soil_moisture_pct": float(soil_moisture_pct),
            "dry_days": int(dry_streak),
            "et0_7d_mm": float(et0_7d),
            "net_balance_mm": float(net_balance_mm),
            "advisory": str(drought_advisory)
        },
        "landslide_proximity": landslide_info
    }

    CACHE_INTEL[cache_key] = (now, result)
    return result
