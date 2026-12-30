import json
from pathlib import Path

import joblib
from fastapi.testclient import TestClient

from app import inference
from app.main import app
from app.scoring import FEATURES, indices
from ml.train import generate

client = TestClient(app)
fixture = Path(__file__).resolve().parents[2] / "shared/profiles.json"
profiles = json.loads(fixture.read_text())


def test_model_and_health():
    assert client.get("/health").json()["modelVersion"] == "synthetic-linear-v1"
    for q in profiles:
        result = client.post("/v1/scenario", json=q).json()
        assert result["source"] == "synthetic_model"
        assert result["indices"] == indices(q["answers"])
        assert len(result["scenarios"]) == 3
        assert result == client.post("/v1/scenario", json=q).json()
        for path in result["scenarios"]:
            assert all(0 <= v <= 100 for v in path["indices"].values())
            r = client.post("/v1/simulate", json={**q, "habits": path["habits"]})
            assert r.json()["indices"] == path["indices"]


def test_invalid():
    q = profiles[0]
    for val in (None, 0, 6, "1", True, 2.1):
        assert (
            client.post(
                "/v1/scenario", json={**q, "answers": {**q["answers"], "learning": val}}
            ).status_code
            == 422
        )
    assert client.post("/v1/scenario", json={}).status_code == 422
    assert client.post("/v1/scenario", json={"x": "a" * 5000}).status_code == 413
    assert client.post("/v1/simulate", json=q).status_code == 422


def test_fallback(tmp_path, monkeypatch):
    file = tmp_path / "incompatible"
    assert inference.load(file) is None
    joblib.dump({"metadata": {"version": "old"}}, file)
    assert inference.load(file) is None
    monkeypatch.setattr(inference, "model", None)
    data = client.post("/v1/scenario", json=profiles[0]).json()
    assert data["source"] == "rule_based"
    assert data["missing"] == ["support", "organization"]


def test_data():
    x, y = generate(400)
    assert x.equals(generate(400)[0])
    assert list(x) == FEATURES and not y.isna().any().any()
    assert (
        inference.predict(x.astype(object).where(x.notna(), None).to_dict("records"))[0]
        == "synthetic_model"
    )
