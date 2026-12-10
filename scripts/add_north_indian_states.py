import os, json, random
import pandas as pd
import numpy as np
from shapely.geometry import shape, Point

BASE_DIR = r"c:\Users\Lenovo\OneDrive\Desktop\floodwatch-india\floodwatch-india"
BOUNDARIES_DIR = os.path.join(BASE_DIR, "data", "boundaries")
DATA_DIR = os.path.join(BASE_DIR, "data")

TARGET_STATES = {
    "punjab": {
        "name": "Punjab",
        "points": 350,
        "elev_range": (180, 450),
        "slope_range": (0.5, 4.0),
        "water_freq_range": (2.0, 15.0),
        "center": [31.1471, 75.3412],
        "zoom": 8
    },
    "haryana": {
        "name": "Haryana",
        "points": 350,
        "elev_range": (200, 380),
        "slope_range": (0.5, 3.5),
        "water_freq_range": (1.0, 12.0),
        "center": [29.0588, 76.0856],
        "zoom": 8
    },
    "delhi": {
        "name": "Delhi",
        "points": 180,
        "elev_range": (205, 300),
        "slope_range": (0.2, 2.5),
        "water_freq_range": (3.0, 18.0),
        "center": [28.7041, 77.1025],
        "zoom": 10
    },
    "up": {
        "name": "Uttar Pradesh",
        "points": 450,
        "elev_range": (60, 320),
        "slope_range": (0.2, 3.0),
        "water_freq_range": (3.0, 22.0),
        "center": [26.8467, 80.9462],
        "zoom": 7
    },
    "ladakh": {
        "name": "Ladakh",
        "points": 380,
        "elev_range": (3000, 5800),
        "slope_range": (12.0, 38.0),
        "water_freq_range": (0.5, 6.0),
        "center": [34.1526, 77.5771],
        "zoom": 7
    },
    "chandigarh": {
        "name": "Chandigarh",
        "points": 90,
        "elev_range": (300, 360),
        "slope_range": (0.5, 2.0),
        "water_freq_range": (1.0, 10.0),
        "center": [30.7333, 76.7794],
        "zoom": 11
    }
}

def main():
    all_states_path = os.path.join(BOUNDARIES_DIR, "india_states_all.geojson")
    with open(all_states_path, "r", encoding="utf-8") as f:
        india_geojson = json.load(f)

    for region_id, cfg in TARGET_STATES.items():
        state_name = cfg["name"]
        print(f"Processing {state_name} ({region_id})...")

        # 1. Find feature in geojson
        feat = None
        for f in india_geojson["features"]:
            p = f["properties"]
            name = p.get("st_nm") or p.get("NAME_1")
            if name and name.lower() == state_name.lower():
                feat = f
                break

        if not feat:
            print(f"Warning: Could not find {state_name} in india_states_all.geojson")
            continue

        # Save individual boundary GeoJSON
        bnd_path = os.path.join(BOUNDARIES_DIR, f"{region_id}_boundary.geojson")
        with open(bnd_path, "w", encoding="utf-8") as bf:
            json.dump({
                "type": "FeatureCollection",
                "features": [feat]
            }, bf)
        print(f"  -> Saved boundary: {bnd_path}")

        # 2. Sample terrain points inside the state polygon
        geom = shape(feat["geometry"])
        minx, miny, maxx, maxy = geom.bounds

        sampled_points = []
        max_attempts = cfg["points"] * 40
        attempts = 0

        while len(sampled_points) < cfg["points"] and attempts < max_attempts:
            attempts += 1
            rand_lon = random.uniform(minx, maxx)
            rand_lat = random.uniform(miny, maxy)
            pt = Point(rand_lon, rand_lat)
            if geom.contains(pt):
                # Elevation gradient with slight noise
                e_min, e_max = cfg["elev_range"]
                s_min, s_max = cfg["slope_range"]
                w_min, w_max = cfg["water_freq_range"]

                elevation = round(random.uniform(e_min, e_max), 1)
                slope = round(random.uniform(s_min, s_max), 1)
                hist_water = round(random.uniform(w_min, w_max), 1)

                sampled_points.append({
                    "lon": rand_lon,
                    "lat": rand_lat,
                    "elevation": elevation,
                    "slope": slope,
                    "hist_water_freq": hist_water,
                    "region": region_id
                })

        df = pd.DataFrame(sampled_points)
        csv_path = os.path.join(DATA_DIR, f"terrain_{region_id}.csv")
        df.to_csv(csv_path, index=False)
        print(f"  -> Generated {len(df)} terrain points inside polygon: {csv_path}")

    print("\nAll North Indian states generated successfully!")

if __name__ == "__main__":
    main()
