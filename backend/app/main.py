from contextlib import asynccontextmanager

import httpx
from fastapi import FastAPI, HTTPException, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

from . import db, ingest, matching


@asynccontextmanager
async def lifespan(_):
    db.init()
    yield


app = FastAPI(title="SkillTwin", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(ValueError)
def bad_input(_: Request, e: ValueError):
    return JSONResponse({"detail": str(e)}, status_code=400)


@app.exception_handler(httpx.HTTPError)
def upstream(_: Request, e: httpx.HTTPError):
    return JSONResponse({"detail": "GitHub request failed"}, status_code=502)


class Repo(BaseModel):
    url: str


class Job(BaseModel):
    job_description: str = Field(min_length=20, max_length=20_000)


def store(kind, name, chunks):
    if not chunks:
        raise ValueError("No readable content found")
    return db.save_source(kind, name, chunks)


@app.get("/health")
def health():
    with db.connect() as c:
        c.execute("SELECT 1")
    return {"status": "ok"}


@app.post("/sources/github")
def add_repo(repo: Repo):
    return store("github", *ingest.github(repo.url))


@app.post("/sources/resume")
def add_resume(file: UploadFile):
    data = file.file.read(ingest.MAX_PDF + 1)
    name = file.filename or "resume.pdf"
    return store("resume", name, ingest.resume(name, data))


@app.get("/sources")
def sources():
    with db.connect() as c:
        rows = c.execute(
            "SELECT s.id, s.kind, s.name, COUNT(c.id)::int"
            " FROM sources s LEFT JOIN chunks c ON c.source_id=s.id"
            " GROUP BY s.id ORDER BY s.id"
        ).fetchall()
    return [{"id": i, "kind": k, "name": n, "chunks": ch} for i, k, n, ch in rows]


@app.delete("/sources/{source_id}")
def delete(source_id: int):
    with db.connect() as c:
        if not c.execute("DELETE FROM sources WHERE id=%s", (source_id,)).rowcount:
            raise HTTPException(404, "Source not found")
    return {"deleted": source_id}


@app.get("/skills")
def skills():
    return matching.profile()


@app.post("/match")
def match(job: Job):
    return matching.match(job.job_description)
