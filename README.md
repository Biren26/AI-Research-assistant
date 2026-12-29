# AI-Research-assistant
an actual AI agent that can independently research a topic, search for information, evaluate sources, identify information gaps, conduct additional searches, and generate a well-structured research report.

## Backend setup

Run from the repository root:

```bash
cd backend
python3 -m venv .venv  # Only if the virtual environment does not exist.
.venv/bin/python -m pip install --timeout 120 --retries 5 -r requirements.txt
```

Configure `backend/.env` using [backend/.env.example](backend/.env.example),
then initialize the PostgreSQL checkpoint tables:

```bash
.venv/bin/python -m scripts.setup_checkpointer
```

Use the virtual environment's Python rather than system `pip`, which may
reject installation with `externally-managed-environment`.

Then apply database migrations and start the API:

```bash
.venv/bin/python -m alembic upgrade head
.venv/bin/python -m uvicorn app.main:app --port 8000
```

`backend/.env` also needs `JWT_SECRET` (generate with
`python -c "import secrets; print(secrets.token_urlsafe(48))"`). Optional:
`JWT_EXPIRE_MINUTES`, `COOKIE_SECURE` (set `True` behind HTTPS) and
`CORS_ORIGINS` (comma-separated frontend origins). Research created before
user accounts existed has no owner and is not visible to any user.

## Frontend setup

```bash
cd frontend
cp .env.example .env.local  # NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
npm install
npm run dev
```

Open http://localhost:3000, register an account and start a research.
Use `npm run lint` and `npm run build` to verify changes.
