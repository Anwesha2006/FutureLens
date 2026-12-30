"""From backend run python -m ml.train. Never trains on visitor data."""

import json
from datetime import date
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
import sklearn
from sklearn.dummy import DummyRegressor
from sklearn.ensemble import RandomForestRegressor
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline

from app.scoring import FEATURES, LIMIT, OPTIONAL, VERSION, WEIGHTS, target

SEED = 2027
ROOT = Path(__file__).resolve().parents[1]


def generate(n=10000):
    rng = np.random.default_rng(SEED)
    frame = pd.DataFrame(rng.integers(1, 6, size=(n, len(FEATURES))), columns=FEATURES)
    for key in OPTIONAL:
        frame[key] = frame[key].astype(float).mask(rng.random(n) < 0.15)
    records = frame.astype(object).where(frame.notna(), None).to_dict("records")
    return frame, pd.DataFrame([target(row) for row in records])


def train():
    X, y = generate()
    train_x, test_x, train_y, test_y = train_test_split(
        X, y, test_size=0.2, random_state=SEED
    )
    metrics = {}
    models = {}
    for name, estimator in [
        ("dummy", DummyRegressor()),
        ("linear", LinearRegression()),
        ("forest", RandomForestRegressor(n_estimators=48, random_state=SEED, n_jobs=2)),
    ]:
        model = make_pipeline(
            SimpleImputer(strategy="constant", fill_value=3), estimator
        )
        model.fit(train_x, train_y)
        mae = mean_absolute_error(
            test_y, model.predict(test_x), multioutput="raw_values"
        )
        metrics[name] = dict(zip(WEIGHTS, mae.round(10).tolist()))
        models[name] = model
    metadata = {
        "version": VERSION,
        "features": FEATURES,
        "dimensions": list(WEIGHTS),
        "seed": SEED,
        "sklearn": sklearn.__version__,
        "trained": date.today().isoformat(),
        "mae": metrics,
        "limitations": LIMIT,
        "profiles": len(X),
        "selected": "linear",
    }
    folder = ROOT / "artifacts"
    folder.mkdir(exist_ok=True)
    joblib.dump(
        {"metadata": metadata, "pipeline": models["linear"]}, folder / "model.joblib"
    )
    (folder / "metrics.json").write_text(json.dumps(metadata, indent=2) + "\n")
    # Export the fitted estimator for hosts without a Python process.
    linear = models["linear"][-1]
    portable = {
        "version": VERSION,
        "features": FEATURES,
        "dimensions": list(WEIGHTS),
        "coefficients": linear.coef_.round(10).tolist(),
        "bias": linear.intercept_.round(10).tolist(),
    }
    dest = ROOT.parent / "frontend" / "lib"
    if dest.is_dir():
        (dest / "linear.json").write_text(json.dumps(portable, indent=2) + "\n")
    print(json.dumps(metadata, indent=2))


if __name__ == "__main__":
    train()
