from fastapi.testclient import TestClient

from app.companion import local_reply
from app.main import app
from app.schemas import ChatRequest

client = TestClient(app)


def test_local_reply_prefers_self_report():
    text, activity = local_reply(
        ChatRequest(emotion="happy", uncertain=False, confidence=0.9, style="supportive", selfReportedMood="sad")
    )
    assert "thanks for telling me" in text.lower()
    assert activity is not None and activity["kind"] == "breathing"  # sad -> breathing


def test_local_reply_uncertain_does_not_guess():
    text, activity = local_reply(
        ChatRequest(emotion="angry", uncertain=True, confidence=0.1, style="supportive")
    )
    assert activity is None
    assert "guess" in text.lower() or "can't read" in text.lower() or "unclear" in text.lower()


def test_local_reply_funny_attaches_joke():
    _text, activity = local_reply(
        ChatRequest(emotion="neutral", uncertain=False, confidence=0.8, style="funny")
    )
    assert activity is not None and activity["kind"] == "joke"


def test_local_reply_acknowledges_user_text():
    text, _ = local_reply(
        ChatRequest(emotion="neutral", uncertain=False, confidence=0.7, style="calm", userMessage="rough day")
    )
    assert "i hear you" in text.lower()


def test_health_endpoint_reports_no_llm_by_default():
    resp = client.get("/api/health")
    assert resp.status_code == 200
    body = resp.json()
    assert body["ok"] is True
    assert body["llmConfigured"] is False


def test_chat_endpoint_falls_back_to_local():
    resp = client.post(
        "/api/chat",
        json={"emotion": "sad", "uncertain": False, "confidence": 0.8, "style": "supportive"},
    )
    assert resp.status_code == 200
    body = resp.json()
    assert body["source"] == "local"
    assert len(body["text"]) > 0
    assert body["activity"]["kind"] == "breathing"


def test_chat_endpoint_validates_bad_emotion():
    resp = client.post("/api/chat", json={"emotion": "ecstatic", "style": "supportive"})
    assert resp.status_code == 422  # unknown label rejected by schema
