from pathlib import Path

from fastapi.testclient import TestClient

from app.main import create_app


def make_client(tmp_path: Path) -> TestClient:
    return TestClient(create_app(tmp_path / "test.db"))


def test_dashboard_returns_seeded_summary(tmp_path: Path) -> None:
    with make_client(tmp_path) as client:
        response = client.get("/api/dashboard")

    assert response.status_code == 200
    assert response.json()["summary"] == {
        "total": 3,
        "pending": 1,
        "approved": 1,
        "rejected": 1,
    }
    assert len(response.json()["recent"]) == 3


def test_create_leave_request(tmp_path: Path) -> None:
    with make_client(tmp_path) as client:
        response = client.post(
            "/api/leave-requests",
            json={
                "applicant": "赵敏",
                "leave_type": "年假",
                "start_date": "2026-08-20",
                "end_date": "2026-08-21",
                "reason": "家庭安排",
            },
        )

    assert response.status_code == 201
    assert response.json()["status"] == "pending"
    assert response.json()["applicant"] == "赵敏"


def test_reject_invalid_date_range(tmp_path: Path) -> None:
    with make_client(tmp_path) as client:
        response = client.post(
            "/api/leave-requests",
            json={
                "applicant": "赵敏",
                "leave_type": "事假",
                "start_date": "2026-08-21",
                "end_date": "2026-08-20",
                "reason": "个人事务",
            },
        )

    assert response.status_code == 422


def test_pending_request_can_be_approved_once(tmp_path: Path) -> None:
    with make_client(tmp_path) as client:
        response = client.patch(
            "/api/leave-requests/1/status", json={"status": "approved"}
        )
        repeated_response = client.patch(
            "/api/leave-requests/1/status", json={"status": "rejected"}
        )

    assert response.status_code == 200
    assert response.json()["status"] == "approved"
    assert repeated_response.status_code == 409


def test_missing_request_returns_not_found(tmp_path: Path) -> None:
    with make_client(tmp_path) as client:
        response = client.patch(
            "/api/leave-requests/999/status", json={"status": "approved"}
        )

    assert response.status_code == 404

