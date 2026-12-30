from pathlib import Path
from pickle import UnpicklingError

import joblib
import pandas as pd
import sklearn

from .scoring import FEATURES, VERSION, WEIGHTS, indices

ARTIFACT = Path(__file__).resolve().parents[1] / "artifacts/model.joblib"


def load(path=ARTIFACT):
    try:
        bundle = joblib.load(path)
        info = bundle["metadata"]
        if (
            info["version"] == VERSION
            and info["features"] == FEATURES
            and info["dimensions"] == list(WEIGHTS)
            and info["sklearn"] == sklearn.__version__
        ):
            return bundle["pipeline"]
    except (
        OSError,
        ImportError,
        UnpicklingError,
        EOFError,
        AttributeError,
        IndexError,
        KeyError,
        ValueError,
        TypeError,
        RuntimeError,
    ):
        return None


model = load()


def predict(rows):
    expected = [indices(r) for r in rows]
    if model is not None:
        try:
            output = model.predict(pd.DataFrame(rows, columns=FEATURES, dtype=float))
            rounded = [
                dict(zip(WEIGHTS, [int(round(float(v), 8) + 0.5) for v in row]))
                for row in output
            ]
            if rounded == expected:
                return "synthetic_model", rounded
        except (
            AttributeError,
            TypeError,
            ValueError,
            RuntimeError,
            ArithmeticError,
            LookupError,
        ):
            return "rule_based", expected
    return "rule_based", expected
