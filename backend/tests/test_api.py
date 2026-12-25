def test_health_check(client):
    for path in ("/health", "/api/health"):
        response = client.get(path)
        assert response.status_code == 200
        assert response.json() == {"status": "ok", "database": "connected"}


def test_notes_crud_lifecycle(client):
    # Create
    create_res = client.post(
        "/api/notes",
        json={"title": "CI Pipeline", "content": "Run pytest on every pull request."},
    )
    assert create_res.status_code == 201
    created = create_res.json()
    note_id = created["id"]
    assert created["title"] == "CI Pipeline"

    # Read / List
    list_res = client.get("/api/notes")
    assert list_res.status_code == 200
    notes = list_res.json()
    assert len(notes) == 1
    assert notes[0]["id"] == note_id

    # Update
    update_res = client.put(
        f"/api/notes/{note_id}",
        json={"title": "Updated CI Pipeline", "content": "Now includes linting."},
    )
    assert update_res.status_code == 200
    assert update_res.json()["title"] == "Updated CI Pipeline"
    assert update_res.json()["content"] == "Now includes linting."

    # Delete
    delete_res = client.delete(f"/api/notes/{note_id}")
    assert delete_res.status_code == 204

    # Confirm deleted
    assert client.get("/api/notes").json() == []
    assert client.delete(f"/api/notes/{note_id}").status_code == 404


def test_summarize_note_mocked(client, monkeypatch):
    def fake_summarize(content: str) -> tuple[str, int]:
        assert "FastAPI" in content
        return "- Built FastAPI backend\n- Added pytest suite", 42

    monkeypatch.setattr("app.main.summarize_text", fake_summarize)

    response = client.post(
        "/api/ai/summarize",
        json={"content": "Today I built a FastAPI backend and added tests."},
    )
    assert response.status_code == 200
    data = response.json()
    assert data["summary"] == "- Built FastAPI backend\n- Added pytest suite"
    assert data["tokens_used"] == 42
    assert isinstance(data["model"], str) and data["model"]


def test_summarize_rejects_empty_content(client):
    response = client.post("/api/ai/summarize", json={"content": ""})
    assert response.status_code == 422


def test_summarize_missing_api_key_returns_503(client, monkeypatch):
    def missing_key(_: str):
        raise ValueError("GEMINI_API_KEY is not configured.")

    monkeypatch.setattr("app.main.summarize_text", missing_key)

    response = client.post("/api/ai/summarize", json={"content": "Test note"})
    assert response.status_code == 503
    assert response.json()["detail"] == "GEMINI_API_KEY is not configured."
