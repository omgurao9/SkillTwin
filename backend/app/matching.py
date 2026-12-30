import re

from .db import connect, search
from .embeddings import embed

# name -> (description used for embedding, regex used for literal evidence)
SKILLS = {
    "Python": ("Python programming", r"\bpython\b|^import \w|def \w+\(|\.py\b"),
    "JavaScript": ("JavaScript programming", r"\bjavascript\b|\.jsx?\b"),
    "TypeScript": ("TypeScript programming", r"\btypescript\b|\.tsx?\b"),
    "Java": ("Java programming", r"\bjava\b|\.java\b"),
    "C++": ("C++ programming", r"c\+\+|\.cpp\b"),
    "React": ("React frontend components", r"\breact\b|useState|useEffect"),
    "REST APIs": ("designing RESTful web APIs", r"\brest(ful)?\b(?= api| service)|\bfastapi\b|\bflask\b|@(app|router)\.(get|post)"),
    "SQL": ("SQL relational databases", r"\bsql\b|postgres|mysql|sqlite|SELECT .+ FROM"),
    "Docker": ("Docker containers", r"docker|^FROM \S+"),
    "Kubernetes": ("Kubernetes orchestration", r"kubernetes|\bk8s\b|kubectl"),
    "CI/CD": ("continuous integration and deployment pipelines", r"ci/cd|github actions|\.github/workflows|jenkins"),
    "Testing": ("automated software testing", r"pytest|unittest|\bjest\b|unit tests?|\btesting\b"),
    "Authentication": ("user authentication and security", r"\bjwt\b|oauth|authentication"),
    "Machine Learning": ("training and evaluating machine learning models", r"machine learning|sklearn|scikit"),
    "Deep Learning": ("deep neural networks", r"deep learning|\btorch\b|pytorch|tensorflow|keras"),
    "NLP": ("natural language processing and embeddings", r"\bnlp\b|transformers|embeddings?\b"),
    "Data Analysis": ("data analysis with dataframes", r"pandas|numpy|data analysis"),
    "Git": ("Git version control", r"\bgit\b"),
    "AWS": ("Amazon Web Services cloud", r"\baws\b|boto3|amazon web services"),
}
# Uncalibrated starting points; tune on labelled pairs
WITH_TERM, SEMANTIC_ONLY = 0.55, 0.70


def mentioned(text: str, path: str = "") -> set[str]:
    hay = f"{path}\n{text}"
    return {n for n, (_, rx) in SKILLS.items() if re.search(rx, hay, re.I | re.M)}


def cite(hit: dict) -> dict:
    return {**hit, "similarity": round(hit["similarity"], 3), "content": hit["content"][:600]}


def profile() -> list[dict]:
    names = list(SKILLS)
    vectors = embed([SKILLS[n][0] for n in names], query=True)
    out = []
    with connect() as conn:
        for name, v in zip(names, vectors):
            # literal evidence is searched over the 200 nearest chunks
            hits = [h for h in search(conn, v, 200) if name in mentioned(h["content"], h["path"])]
            if hits:
                out.append({"skill": name, "evidence": [cite(h) for h in hits[:3]]})
    return out


def requirements(job: str) -> list[str]:
    parts = re.split(r"\n+|(?<=[.;])\s+|[•●▪]", job)
    clean = [p.strip(" -*\t.;") for p in parts]
    return [p for p in clean if not p.endswith(":") and (len(p.split()) >= 3 or mentioned(p))][:40]


def match(job: str) -> dict:
    reqs = requirements(job)
    if not reqs:
        raise ValueError("No requirements found in the job description")
    skills = {s["skill"] for s in profile()}
    results = []
    with connect() as conn:
        for req, v in zip(reqs, embed(reqs, query=True)):
            wants = mentioned(req)
            hits = search(conn, v)
            for h in hits:
                h["terms"] = sorted(wants & mentioned(h["content"], h["path"]))
            hits.sort(key=lambda h: h["similarity"] + 0.1 * bool(h["terms"]), reverse=True)
            missing = sorted(wants - skills)
            strong = [h for h in hits
                      if h["similarity"] >= (WITH_TERM if h["terms"] else SEMANTIC_ONLY)]
            if wants:
                status = "missing" if not wants & skills else \
                    "supported" if strong and not missing else "partial"
            else:
                status = "partial" if strong else "missing"
            results.append({"requirement": req, "status": status, "missing_skills": missing,
                            "evidence": [cite(h) for h in (strong or hits)[:3]]})
    points = {"supported": 1, "partial": 0.5, "missing": 0}
    return {
        "coverage": round(100 * sum(points[r["status"]] for r in results) / len(results)),
        "missing_skills": sorted({s for r in results for s in r["missing_skills"]}),
        "requirements": results,
        "note": "Coverage of requirements by found evidence, not a probability of competence or hiring.",
    }
