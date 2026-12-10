# FloodWatch India
AI-based flood monitoring and risk assessment using Sentinel-1 SAR, GPM IMERG rainfall and SRTM terrain.
Pilot region: Upper Assam (Brahmaputra floodplain, Majuli/Jorhat), June 2022 floods.

## Pipeline
1. `gee/flood_detection.py` – Google Earth Engine: SAR flood extent + feature sampling -> CSV/GeoJSON in Google Drive
2. `ml/train_model.py` – Random Forest (low / moderate / high risk) -> `ml/model.joblib`
3. `backend/main.py` – FastAPI serving risk grid, flood extent, point prediction
4. `frontend/` – Next.js + Leaflet dashboard

## Quick start (demo data, no GEE account needed)
```bash
pip install -r backend/requirements.txt
python ml/train_model.py --demo          # creates data/ demo files + trains model
uvicorn backend.main:app --reload        # run from project root, http://localhost:8000/docs
cd frontend && npm install && npm run dev   # http://localhost:3000
```

## Using real data
```bash
pip install earthengine-api && earthengine authenticate
# edit PROJECT in gee/flood_detection.py, then:
python gee/flood_detection.py            # starts export tasks; download results from Drive
# put grid_features.csv and flood_extent.geojson into data/
python ml/train_model.py
```
Optional: load into PostGIS with `db/schema.sql`.

## Honest scope notes (from the synopsis)
- This is **risk assessment**, not a validated forecast. Forecasting needs forecast rainfall + time-based validation.
- Training labels are a proxy (event flood mask + JRC historical surface water). Replace/augment with NDEM/NRSC flood records for evaluation.
- The model is evaluated with spatial block splits to avoid optimistic neighbour-pixel leakage.
- Demo data is synthetic; do not report its metrics as results.
