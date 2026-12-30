import pytest
from app.chunking import chunk
from app.ingest import github, redact, resume, wanted
from app.matching import mentioned, requirements


def test_python_chunks_keep_lines():
    parts = chunk("a.py", "import os\n\ndef f():\n    return 1\n")
    assert parts[-1]["start"] == 3 and parts[-1]["end"] == 4


def test_text_chunks_split_long_content():
    text = "\n".join(f"line {i}: " + ("x" * 100) for i in range(30))
    parts = chunk("README.md", text)
    assert len(parts) >= 2
    assert parts[0]["start"] == 1
    assert parts[-1]["end"] == 30


def test_secrets_are_filtered():
    assert not wanted(".env")
    assert not wanted(".env.local")
    assert not wanted("node_modules/pkg/index.js")
    assert not wanted("dist/app.min.js")
    assert not wanted("package-lock.json")
    assert wanted("backend/app/main.py")
    assert wanted("Dockerfile")
    redacted = redact('line1\npassword = "hunter2hunter2"\nline3')
    assert "hunter2hunter2" not in redacted
    assert redacted.count("\n") == 2


def test_github_url_validation():
    with pytest.raises(ValueError):
        github("http://gitlab.com/user/repo")
    with pytest.raises(ValueError):
        github("not-a-url")


def test_resume_validation():
    with pytest.raises(ValueError):
        resume("resume.txt", b"not a pdf")
    with pytest.raises(ValueError):
        resume("resume.pdf", b"%PDF" + b"0" * 5_000_001)


def test_requirements_and_skill_mentions():
    jd = """Requirements:
    - Strong Python and FastAPI experience building REST APIs.
    - Docker and Kubernetes deployment pipelines.
    - Automated testing with pytest.
    """
    reqs = requirements(jd)
    assert len(reqs) == 3
    assert {"Python", "REST APIs"}.issubset(mentioned(reqs[0]))
    assert {"Docker", "Kubernetes"}.issubset(mentioned(reqs[1]))
    assert "Testing" in mentioned(reqs[2])
