from __future__ import annotations

import os
import sqlite3
from contextlib import asynccontextmanager
from datetime import date, datetime, timezone
from pathlib import Path
from typing import Literal

from fastapi import FastAPI, HTTPException, Request, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, model_validator


DEFAULT_DATABASE_PATH = Path(__file__).resolve().parents[1] / "oa.db"


class LeaveRequestCreate(BaseModel):
    applicant: str = Field(min_length=1, max_length=40)
    leave_type: Literal["年假", "事假", "病假"]
    start_date: date
    end_date: date
    reason: str = Field(min_length=1, max_length=200)

    @model_validator(mode="after")
    def validate_dates(self) -> "LeaveRequestCreate":
        if self.end_date < self.start_date:
            raise ValueError("结束日期不能早于开始日期")
        return self


class StatusUpdate(BaseModel):
    status: Literal["approved", "rejected"]


def connect(database_path: Path) -> sqlite3.Connection:
    connection = sqlite3.connect(database_path)
    connection.row_factory = sqlite3.Row
    return connection


def serialize_request(row: sqlite3.Row) -> dict[str, object]:
    return dict(row)


def initialize_database(database_path: Path) -> None:
    database_path.parent.mkdir(parents=True, exist_ok=True)
    with connect(database_path) as connection:
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS leave_requests (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                applicant TEXT NOT NULL,
                leave_type TEXT NOT NULL,
                start_date TEXT NOT NULL,
                end_date TEXT NOT NULL,
                reason TEXT NOT NULL,
                status TEXT NOT NULL CHECK (status IN ('pending', 'approved', 'rejected')),
                created_at TEXT NOT NULL
            )
            """
        )
        existing_count = connection.execute(
            "SELECT COUNT(*) FROM leave_requests"
        ).fetchone()[0]
        if existing_count == 0:
            connection.executemany(
                """
                INSERT INTO leave_requests
                    (applicant, leave_type, start_date, end_date, reason, status, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                [
                    (
                        "张三",
                        "年假",
                        "2026-08-10",
                        "2026-08-12",
                        "家庭出行",
                        "pending",
                        "2026-08-05T09:20:00+00:00",
                    ),
                    (
                        "李梅",
                        "病假",
                        "2026-08-06",
                        "2026-08-06",
                        "身体不适",
                        "approved",
                        "2026-08-04T13:10:00+00:00",
                    ),
                    (
                        "王强",
                        "事假",
                        "2026-08-15",
                        "2026-08-15",
                        "办理个人事务",
                        "rejected",
                        "2026-08-03T07:45:00+00:00",
                    ),
                ],
            )


def create_app(database_path: Path | None = None) -> FastAPI:
    @asynccontextmanager
    async def lifespan(app: FastAPI):
        initialize_database(app.state.database_path)
        yield

    app = FastAPI(title="简易 OA API", version="0.1.0", lifespan=lifespan)
    app.state.database_path = database_path or Path(
        os.getenv("OA_DATABASE_PATH", DEFAULT_DATABASE_PATH)
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.get("/api/health")
    def health() -> dict[str, str]:
        return {"status": "ok"}

    @app.get("/api/dashboard")
    def dashboard(request: Request) -> dict[str, object]:
        with connect(request.app.state.database_path) as connection:
            totals = connection.execute(
                """
                SELECT
                    COUNT(*) AS total,
                    COALESCE(SUM(status = 'pending'), 0) AS pending,
                    COALESCE(SUM(status = 'approved'), 0) AS approved,
                    COALESCE(SUM(status = 'rejected'), 0) AS rejected
                FROM leave_requests
                """
            ).fetchone()
            recent_rows = connection.execute(
                "SELECT * FROM leave_requests ORDER BY created_at DESC LIMIT 3"
            ).fetchall()
        return {
            "summary": dict(totals),
            "recent": [serialize_request(row) for row in recent_rows],
        }

    @app.get("/api/leave-requests")
    def list_leave_requests(request: Request) -> list[dict[str, object]]:
        with connect(request.app.state.database_path) as connection:
            rows = connection.execute(
                "SELECT * FROM leave_requests ORDER BY created_at DESC"
            ).fetchall()
        return [serialize_request(row) for row in rows]

    @app.post("/api/leave-requests", status_code=status.HTTP_201_CREATED)
    def create_leave_request(
        payload: LeaveRequestCreate, request: Request
    ) -> dict[str, object]:
        created_at = datetime.now(timezone.utc).isoformat()
        with connect(request.app.state.database_path) as connection:
            cursor = connection.execute(
                """
                INSERT INTO leave_requests
                    (applicant, leave_type, start_date, end_date, reason, status, created_at)
                VALUES (?, ?, ?, ?, ?, 'pending', ?)
                """,
                (
                    payload.applicant.strip(),
                    payload.leave_type,
                    payload.start_date.isoformat(),
                    payload.end_date.isoformat(),
                    payload.reason.strip(),
                    created_at,
                ),
            )
            row = connection.execute(
                "SELECT * FROM leave_requests WHERE id = ?", (cursor.lastrowid,)
            ).fetchone()
        return serialize_request(row)

    @app.patch("/api/leave-requests/{request_id}/status")
    def update_status(
        request_id: int, payload: StatusUpdate, request: Request
    ) -> dict[str, object]:
        with connect(request.app.state.database_path) as connection:
            row = connection.execute(
                "SELECT * FROM leave_requests WHERE id = ?", (request_id,)
            ).fetchone()
            if row is None:
                raise HTTPException(status_code=404, detail="申请不存在")
            if row["status"] != "pending":
                raise HTTPException(status_code=409, detail="该申请已经处理")
            connection.execute(
                "UPDATE leave_requests SET status = ? WHERE id = ?",
                (payload.status, request_id),
            )
            updated_row = connection.execute(
                "SELECT * FROM leave_requests WHERE id = ?", (request_id,)
            ).fetchone()
        return serialize_request(updated_row)

    return app


app = create_app()
