from fastapi.testclient import TestClient

from clinical_intel.api.main import app

client = TestClient(app)


def test_health() -> None:
    response = client.get("/health")
    assert response.status_code == 200
    payload = response.json()
    assert payload["status"] == "ok"
    assert payload["trials"] > 10_000
    assert payload["research_use_only"] is True


def test_trials_search() -> None:
    response = client.get("/trials", params={"q": "low back pain", "limit": 5})
    assert response.status_code == 200
    payload = response.json()
    assert payload["total"] >= 1
    assert len(payload["items"]) <= 5


def test_classify_endpoint() -> None:
    response = client.post("/classify-endpoint", json={"text": "Time to reoperation at 24 months"})
    assert response.status_code == 200
    assert response.json()["label"] == "Survival"


def test_predict_responder() -> None:
    response = client.post(
        "/predict-responder",
        json={
            "comi_0": 8,
            "comi_6w": 7,
            "promis_0": 34,
            "nrs_0": 6.6,
            "age": 62,
            "female": 1,
            "depression": 0,
            "fusion": 0,
            "complication": 0,
        },
    )
    assert response.status_code == 200
    payload = response.json()
    assert 0 <= payload["risk_12m_non_response"] <= 1
    assert payload["research_use_only"] is True
