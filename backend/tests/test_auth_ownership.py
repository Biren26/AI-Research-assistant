import uuid

import httpx
import pytest
from sqlalchemy import delete

from app.api.routes import research as research_routes
from app.database.session import AsyncSessionLocal, engine
from app.main import app
from app.models.user import User


@pytest.mark.asyncio
async def test_authentication_and_ownership(monkeypatch):
    async def fake_run(*args, **kwargs):
        return None

    monkeypatch.setattr(research_routes, "run_research", fake_run)

    suffix = uuid.uuid4().hex[:10]
    emails = [f"pytest-a-{suffix}@example.com", f"pytest-b-{suffix}@example.com"]
    password = "correct-horse-battery"

    transport = httpx.ASGITransport(app=app)
    base_url = "http://test/api/v1"

    try:
        async with httpx.AsyncClient(transport=transport, base_url=base_url) as anon, \
                httpx.AsyncClient(transport=transport, base_url=base_url) as alice, \
                httpx.AsyncClient(transport=transport, base_url=base_url) as bob:

            # Protected routes reject unauthenticated callers.
            assert (await anon.get("/research/")).status_code == 401
            assert (await anon.get("/auth/me")).status_code == 401
            assert (
                await anon.get("/auth/me", headers={"Authorization": "Bearer garbage"})
            ).status_code == 401

            # Registration, duplicate handling, validation.
            body = {"full_name": "Alice", "email": emails[0], "password": password}
            created = await alice.post("/auth/register", json=body)
            assert created.status_code == 201
            assert "password" not in created.text
            assert "httponly" in created.headers["set-cookie"].lower()
            assert (await anon.post("/auth/register", json=body)).status_code == 409
            assert (
                await anon.post("/auth/register", json={**body, "email": "bad", "password": "x"})
            ).status_code == 422

            # Login failures are indistinguishable for wrong password and unknown email.
            bad = await anon.post("/auth/login", json={"email": emails[0], "password": "wrong-password"})
            unknown = await anon.post("/auth/login", json={"email": "nobody@example.com", "password": "wrong-password"})
            assert bad.status_code == unknown.status_code == 401
            assert bad.json() == unknown.json()
            assert (await anon.post("/auth/login", json={"email": emails[0], "password": password})).status_code == 200

            await bob.post("/auth/register", json={"full_name": "Bob", "email": emails[1], "password": password})
            assert (await bob.get("/auth/me")).json()["email"] == emails[1]

            # Alice creates research and can read it.
            item = await alice.post("/research/", json={"question": "What is retrieval augmented generation?"})
            assert item.status_code == 200
            research_id = item.json()["id"]
            assert (await alice.get(f"/research/{research_id}")).status_code == 200
            assert [r["id"] for r in (await alice.get("/research/")).json()] == [research_id]

            # Bob cannot see, read, retry, or delete it.
            assert (await bob.get("/research/")).json() == []
            for call in (
                bob.get(f"/research/{research_id}"),
                bob.get(f"/research/{research_id}/report"),
                bob.post(f"/research/{research_id}/retry"),
                bob.delete(f"/research/{research_id}"),
            ):
                assert (await call).status_code == 404

            # A user_id supplied by the client is ignored; ownership comes from the token.
            bobs = await bob.post(
                "/research/",
                json={"question": "A second research question", "user_id": created.json()["id"]},
            )
            assert bobs.status_code == 200
            assert (await alice.get(f"/research/{bobs.json()['id']}")).status_code == 404

            # Retry only applies to failed research.
            assert (await alice.post(f"/research/{research_id}/retry")).status_code == 409

            # Owner can delete; logout drops access.
            assert (await bob.delete(f"/research/{bobs.json()['id']}")).status_code == 200
            await alice.post("/auth/logout")
            alice.cookies.clear()
            assert (await alice.get("/research/")).status_code == 401
    finally:
        # Research rows are removed by the ON DELETE CASCADE foreign key.
        async with AsyncSessionLocal() as db:
            await db.execute(delete(User).where(User.email.in_(emails)))
            await db.commit()
        await engine.dispose()
