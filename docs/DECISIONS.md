# Architecture decision log

Record important decisions here so contributors can coordinate without relying on private conversations. Status values: Proposed, Accepted, Superseded. Proposed decisions require owner confirmation when they materially affect scope or architecture.

## ADR-001 — Embeddings as the core capability

**Status:** Accepted (product direction)

Use semantic embeddings to retrieve project evidence for individual skill and job requirements, rather than relying only on resume keyword overlap. Store source provenance and present explainable matches. Compare against a lexical baseline. A similarity score is not proof of skill or a hiring probability.

## ADR-002 — Prioritize a complete MVP vertical slice

**Status:** Proposed

Start with authorized/public GitHub data and uploaded resume/document evidence, a target job description, embedding-based retrieval, an evidence-backed profile and skill-gap dashboard. Defer fine-tuning, team matching and full production integrations. This reduces delivery risk while preserving the product's ML depth.

## ADR-003 — Modular application stack

**Status:** Proposed

Use FastAPI, React/Tailwind, PostgreSQL with pgvector, and local transformer embedding models. Validate exact versions and hardware compatibility at scaffolding/model selection; consider a lightweight development fallback only if justified. Keep relational and vector metadata consistent. Do not compare text/code vectors unless they are in a verified compatible space.

## ADR-004 — Evidence-aware evaluation

**Status:** Proposed

Benchmark semantic, lexical and optionally hybrid retrieval using human-labeled requirement–evidence relevance pairs, separated into development and held-out evaluation sets. Track ranking quality, latency and failure cases. Do not invent scores or use evaluation labels as profile evidence.

## ADR-005 — Repository-first collaboration

**Status:** Accepted (workflow)

Use AGENTS.md, TASKS.md, decision records, branches, commits and pull requests to coordinate ChatGPT, Antigravity and Claude. Om Gurao retains ownership and approves major decisions. Use actual tests and verified artifacts to determine done status.

## Decision template

- ID and title:
- Status:
- Context and constraints:
- Options considered:
- Decision and rationale:
- Consequences and limitations:
- Owner approval / linked task or PR:
