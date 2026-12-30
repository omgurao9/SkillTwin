import os

import psycopg
from pgvector.psycopg import register_vector

from .embeddings import DIM, MODEL_NAME, embed

URL = os.getenv("DATABASE_URL", "postgresql://skilltwin:skilltwin@127.0.0.1:5433/skilltwin")


def connect():
    conn = psycopg.connect(URL)
    register_vector(conn)
    return conn


def init():
    with psycopg.connect(URL) as c:
        c.execute("CREATE EXTENSION IF NOT EXISTS vector")
        c.execute("""CREATE TABLE IF NOT EXISTS sources(
            id serial PRIMARY KEY, kind text NOT NULL, name text NOT NULL UNIQUE)""")
        c.execute(f"""CREATE TABLE IF NOT EXISTS chunks(
            id serial PRIMARY KEY,
            source_id int NOT NULL REFERENCES sources ON DELETE CASCADE,
            path text, start_line int, end_line int, content text NOT NULL,
            model text NOT NULL, embedding vector({DIM}) NOT NULL)""")


def save_source(kind: str, name: str, chunks: list[dict]) -> dict:
    """Embed first, then replace the source in one transaction."""
    vectors = embed([f"{c['path']}\n{c['content']}" for c in chunks])
    with connect() as conn:
        conn.execute("DELETE FROM sources WHERE name=%s", (name,))
        sid = conn.execute("INSERT INTO sources(kind,name) VALUES(%s,%s) RETURNING id",
                           (kind, name)).fetchone()[0]
        conn.cursor().executemany(
            "INSERT INTO chunks(source_id,path,start_line,end_line,content,model,embedding)"
            " VALUES(%s,%s,%s,%s,%s,%s,%s)",
            [(sid, c["path"], c["start"], c["end"], c["content"], MODEL_NAME, v)
             for c, v in zip(chunks, vectors)])
    return {"id": sid, "name": name, "chunks": len(chunks)}


def search(conn, vector, k: int = 30) -> list[dict]:
    rows = conn.execute(
        "SELECT s.name, c.path, c.start_line, c.end_line, c.content, 1-(c.embedding <=> %s)"
        " FROM chunks c JOIN sources s ON s.id=c.source_id WHERE c.model=%s"
        " ORDER BY c.embedding <=> %s LIMIT %s",
        (vector, MODEL_NAME, vector, k)).fetchall()
    keys = ("source", "path", "start_line", "end_line", "content", "similarity")
    return [dict(zip(keys, r)) for r in rows]
