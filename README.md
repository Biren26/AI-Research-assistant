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
