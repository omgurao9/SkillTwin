# SkillTwin backend (Windows, PowerShell)

Needs Python 3.11 or 3.12 and Docker Desktop (running). From the repository root:

    docker compose up -d
    cd backend
    py -3.11 -m venv .venv
    .\.venv\Scripts\python -m pip install torch --index-url https://download.pytorch.org/whl/cu126
    .\.venv\Scripts\python -m pip install -r requirements.txt
    .\.venv\Scripts\python -m pytest
    .\.venv\Scripts\python -m uvicorn app.main:app --reload

Open http://127.0.0.1:8000/docs. The first import downloads the embedding model.
The server reads real environment variables, not `.env` files.
