"""Train Random Forest flood-risk classifier. Use --demo to generate synthetic data first."""
import argparse, json, os
import numpy as np, pandas as pd, joblib
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report, confusion_matrix

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "data")
FEATURES = ["rain_7d", "rain_30d", "elevation", "slope", "hist_water_freq"]
CLASSES = ["low", "moderate", "high"]

def make_demo(n=4000, seed=0):
    rng = np.random.default_rng(seed)
    lon, lat = rng.uniform(93.5, 94.5, n), rng.uniform(26.5, 27.3, n)
    elev = 80 + (lat - 26.5) * 120 + rng.normal(0, 15, n)
    slope = np.abs(rng.normal(2, 2, n))
    rain7, rain30 = rng.gamma(4, 25, n), rng.gamma(6, 60, n)
    hist = np.clip(rng.normal(20, 25, n), 0, 100)
    score = 0.01 * rain7 + 0.004 * rain30 - 0.02 * (elev - 80) - 0.3 * slope + 0.02 * hist + rng.normal(0, .4, n)
    y = np.digitize(score, np.quantile(score, [0.5, 0.82]))
    df = pd.DataFrame(dict(lon=lon, lat=lat, rain_7d=rain7, rain_30d=rain30, elevation=elev,
                           slope=slope, hist_water_freq=hist, risk_label=y))
    os.makedirs(DATA, exist_ok=True)
    df.to_csv(os.path.join(DATA, "grid_features.csv"), index=False)
    hi = df[df.risk_label == 2].sample(60, random_state=1)
    feats = [{"type": "Feature", "properties": {}, "geometry": {"type": "Polygon", "coordinates": [[
        [r.lon - .01, r.lat - .01], [r.lon + .01, r.lat - .01], [r.lon + .01, r.lat + .01],
        [r.lon - .01, r.lat + .01], [r.lon - .01, r.lat - .01]]]}} for r in hi.itertuples()]
    json.dump({"type": "FeatureCollection", "features": feats}, open(os.path.join(DATA, "flood_extent.geojson"), "w"))
    print("Demo data written to", DATA, "(synthetic - not real results)")

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--demo", action="store_true"); a = ap.parse_args()
    if a.demo: make_demo()
    df = pd.read_csv(os.path.join(DATA, "grid_features.csv")).dropna()
    # Spatial block split: hold out northern 25% of the area to avoid neighbour leakage
    cut = df.lat.quantile(0.75)
    tr, te = df[df.lat <= cut], df[df.lat > cut]
    clf = RandomForestClassifier(n_estimators=300, class_weight="balanced", n_jobs=-1, random_state=42)
    clf.fit(tr[FEATURES], tr.risk_label)
    pred = clf.predict(te[FEATURES])
    present_labels = sorted(te.risk_label.unique())
    present_names = [CLASSES[i] for i in present_labels]
    print(classification_report(te.risk_label, pred, labels=present_labels, target_names=present_names, zero_division=0))
    print("Confusion matrix:\n", confusion_matrix(te.risk_label, pred))
    print(dict(zip(FEATURES, clf.feature_importances_.round(3))))
    clf.fit(df[FEATURES], df.risk_label)   # final model on all data
    joblib.dump(clf, os.path.join(ROOT, "ml", "model.joblib"))
    print("Saved ml/model.joblib")

if __name__ == "__main__":
    main()
