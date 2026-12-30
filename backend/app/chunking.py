import ast

MAX_CHARS = 1200


def _window(lines, first, path):
    out, buf, start = [], [], first
    for n, line in enumerate(lines, first):
        if buf and sum(map(len, buf)) + len(line) > MAX_CHARS:
            out.append((start, n - 1, "\n".join(buf)))
            buf, start = [], n
        buf.append(line[:MAX_CHARS])
    if buf:
        out.append((start, first + len(lines) - 1, "\n".join(buf)))
    return [{"path": path, "start": a, "end": b, "content": t} for a, b, t in out if t.strip()]


def chunk(path: str, text: str) -> list[dict]:
    """Python splits at top-level definitions; everything else by line windows."""
    lines = text.splitlines()
    cuts = {0, len(lines)}
    if path.endswith(".py"):
        try:
            for node in ast.parse(text).body:
                if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
                    first = min([node.lineno] + [d.lineno for d in node.decorator_list])
                    cuts.update({first - 1, node.end_lineno})
        except (SyntaxError, ValueError):
            pass
    cuts = sorted(cuts)
    return [c for a, b in zip(cuts, cuts[1:]) for c in _window(lines[a:b], a + 1, path)]
