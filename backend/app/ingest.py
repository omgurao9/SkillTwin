import io
import os
import re
import zipfile
from pathlib import PurePosixPath

import httpx
from pypdf import PdfReader

from .chunking import chunk

MAX_ZIP, MAX_FILE, MAX_FILES, MAX_PDF = 30_000_000, 100_000, 300, 5_000_000
EXTENSIONS = {".py", ".js", ".jsx", ".ts", ".tsx", ".java", ".go", ".rs", ".c", ".cpp", ".h",
              ".cs", ".rb", ".php", ".sql", ".md", ".txt", ".yml", ".yaml", ".toml", ".json",
              ".html", ".css", ".sh", ".ipynb"}
SKIP_DIRS = {"node_modules", "vendor", "dist", "build", ".git", "venv", ".venv", "__pycache__"}
SKIP_NAMES = re.compile(r"(^\.env)|secret|credential|lock\.|\.lock$|\.min\.", re.I)
SECRETS = re.compile(
    r"-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?(-----END [A-Z ]*PRIVATE KEY-----|$)"
    r"|gh[pousr]_\w{20,}|github_pat_\w{20,}|AKIA[0-9A-Z]{16}|sk-[\w-]{20,}"
    r"|(?i:password|secret|api_?key|token)\w*[\"']?\s*[:=]\s*[\"'][^\"'\n]{8,}[\"']")


def wanted(path: str) -> bool:
    p = PurePosixPath(path)
    return (p.suffix.lower() in EXTENSIONS or p.name == "Dockerfile") \
        and not SKIP_DIRS.intersection(p.parts) and not SKIP_NAMES.search(p.name)


def redact(text: str) -> str:
    # keep the line count so citations stay correct
    return SECRETS.sub(lambda m: "[REDACTED]" + "\n" * m.group().count("\n"), text)


def github(url: str) -> tuple[str, list[dict]]:
    m = re.fullmatch(r"https://github\.com/([\w.-]+)/([\w.-]+?)(?:\.git)?/?", url.strip())
    if not m:
        raise ValueError("Use a URL like https://github.com/owner/repo")
    name = f"{m[1]}/{m[2]}"
    headers = {"Accept": "application/vnd.github+json", "User-Agent": "SkillTwin"}
    if token := os.getenv("GITHUB_TOKEN"):
        headers["Authorization"] = f"Bearer {token}"
    api = f"https://api.github.com/repos/{name}"
    data = bytearray()
    with httpx.Client(headers=headers, follow_redirects=True, timeout=60) as client:
        info = client.get(api)
        if info.status_code != 200 or info.json().get("private"):
            raise ValueError(f"Public repository not available (GitHub HTTP {info.status_code})")
        with client.stream("GET", f"{api}/zipball") as r:
            r.raise_for_status()
            for part in r.iter_bytes():
                data += part
                if len(data) > MAX_ZIP:
                    raise ValueError("Repository archive exceeds 30 MB")
    chunks, count = [], 0
    with zipfile.ZipFile(io.BytesIO(data)) as z:
        for f in z.infolist():
            path = f.filename.split("/", 1)[-1]
            if f.is_dir() or f.file_size > MAX_FILE or not wanted(path):
                continue
            chunks += chunk(path, redact(z.read(f).decode("utf-8", errors="ignore").replace("\0", "")))
            count += 1
            if count >= MAX_FILES:
                break
    return name, chunks


def resume(filename: str, data: bytes) -> list[dict]:
    if len(data) > MAX_PDF or not data.startswith(b"%PDF"):
        raise ValueError("Upload a PDF of at most 5 MB")
    try:
        pages = [p.extract_text() or "" for p in PdfReader(io.BytesIO(data)).pages[:20]]
    except Exception as e:
        raise ValueError("Could not read this PDF") from e
    # line numbers for resumes are per page
    return [c for i, t in enumerate(pages, 1)
            for c in chunk(f"{filename} (page {i})", redact(t.replace("\0", "")))]
