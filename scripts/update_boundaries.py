import urllib.request
import json
import os

url = "https://raw.githubusercontent.com/adarshbiradar/maps-geojson/master/india.json"
req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
with urllib.request.urlopen(req, timeout=15) as resp:
    raw = resp.read().decode("utf-8")
    data = json.loads(raw)

out_all = os.path.join("floodwatch-india", "data", "boundaries", "india_states_all.geojson")
with open(out_all, "w", encoding="utf-8") as f:
    json.dump(data, f)
print(f"Saved full SOI india_states_all.geojson ({os.path.getsize(out_all)} bytes)")

region_key_map = {
    "jammu and kashmir": "jk",
    "ladakh": "ladakh",
    "himachal pradesh": "hp",
    "uttarakhand": "uk",
    "punjab": "punjab",
    "haryana": "haryana",
    "delhi": "delhi",
    "chandigarh": "chandigarh",
    "uttar pradesh": "up",
    "rajasthan": "rajasthan",
    "assam": "assam",
    "arunachal pradesh": "arunachal"
}

for feat in data["features"]:
    props = feat.get("properties", {})
    st_name = props.get("st_nm") or props.get("NAME_1") or props.get("name") or ""
    norm_name = st_name.strip().lower()
    for match_name, reg_key in region_key_map.items():
        if match_name == norm_name:
            single_fc = {
                "type": "FeatureCollection",
                "features": [feat]
            }
            out_path = os.path.join("floodwatch-india", "data", "boundaries", f"{reg_key}_boundary.geojson")
            with open(out_path, "w", encoding="utf-8") as sf:
                json.dump(single_fc, sf)
            print(f"Updated {reg_key}_boundary.geojson ({st_name})")
