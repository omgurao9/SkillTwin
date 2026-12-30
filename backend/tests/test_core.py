from app.chunking import chunk
from app.ingest import redact, wanted


def test_python_chunks_keep_lines():
    parts = chunk("a.py", "import os\n\ndef f():\n    return 1\n")
    assert parts[-1]["start"] == 3 and parts[-1]["end"] == 4


def test_secrets_are_filtered():
    assert not wanted(".env")
    assert "hunter2hunter2" not in redact('password = "hunter2hunter2"')
