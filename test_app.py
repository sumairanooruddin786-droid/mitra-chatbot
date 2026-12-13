import app as bot


def post(body):
    return bot.app.test_client().post("/chat", json=body)


def test_home():
    assert bot.app.test_client().get("/").status_code == 200


def test_reply(monkeypatch):
    monkeypatch.setenv("GROQ_API_KEY", "test")
    monkeypatch.setattr(bot, "generate_reply", lambda messages, mode: "Hello!")
    res = post({"messages": [{"role": "user", "content": "Hi"}]})
    assert res.json == {"response": "Hello!"}


def test_empty_and_invalid():
    assert post({"messages": []}).status_code == 400
    assert post({"messages": [{"role": "system", "content": "x"}]}).status_code == 400
    assert post([1]).status_code == 400


def test_missing_key(monkeypatch):
    monkeypatch.delenv("GROQ_API_KEY", raising=False)
    assert post({"messages": [{"role": "user", "content": "Hi"}]}).status_code == 500
