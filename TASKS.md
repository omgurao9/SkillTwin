# SkillTwin — Shared task board

Owner: Om Gurao. This board is the coordination source of truth. Only mark a task done after its acceptance criteria are met and the relevant change is verified. A preliminary backend has been imported; full runtime verification and the frontend are pending.

Statuses: TODO · IN PROGRESS · REVIEW · DONE · BLOCKED

## MVP backlog (in dependency order)

| ID | Task | Suggested lead | Status | Depends on | Acceptance criteria |
| --- | --- | --- | --- | --- | --- |
| ST-001 | Finalize MVP spec and data contracts | ChatGPT | TODO | — | Agree on target user, workflow, evidence schema, requirement schema, non-goals, and acceptance criteria. |
| ST-002 | Repository scaffolding and local dev setup | Antigravity | TODO | ST-001 | Reproducible backend/frontend setup, health endpoint, env template, ignore rules, test and lint commands, no secrets. |
| ST-003 | GitHub evidence ingestion | Antigravity | TODO | ST-002 | Import authorized/public repository files with provenance, bounds and secret filtering; tests cover skipped files and failures. |
| ST-004 | Resume and document ingestion | Antigravity | TODO | ST-002 | Extract supported text/PDF content, handle invalid input, and preserve source metadata with tests. |
| ST-005 | Chunking and embedding experiments | ChatGPT | TODO | ST-003, ST-004 | Implement meaningful text/code chunks, validate model and dimensions, demonstrate normalized embeddings, and document runtime/retrieval trade-offs. |
| ST-006 | Vector storage and retrieval | Antigravity | TODO | ST-005 | Persist vectors and metadata, retrieve top-K compatible evidence, and test migrations and empty/duplicate input. |
| ST-007 | Requirements and skill mapping | ChatGPT | TODO | ST-006 | Map job requirements to evidence with transparent ranking, source citations, and missing-evidence flags. |
| ST-008 | Frontend dashboard and API integration | Antigravity | TODO | ST-006, ST-007 | User can import evidence, enter a target role, view a digital twin, inspect cited matches and gaps, and see useful error/loading states. |
| ST-009 | Retrieval evaluation and benchmarks | ChatGPT | TODO | ST-007 | Labeled held-out dataset, lexical and dense baselines, measured ranking metrics and latency, documented reproducible results. |
| ST-010 | Independent review, tests and hardening | Claude | TODO | ST-008, ST-009 | Review ML validity, API correctness, security, privacy, data deletion, accessibility and edge cases; report findings and verify fixes. |
| ST-011 | Deployment and product documentation | Antigravity | TODO | ST-010 | Repeatable local/demo deployment, verified setup instructions, CI, screenshots and honest limitations. |

Suggested leads are provisional, not claims or assignments already underway.

## Later extensions

- GitHub OAuth and incremental re-indexing
- Personalized learning-resource recommendations
- Model fine-tuning after baseline evaluation
- Complementary team matching
- Expanded data sources and production hosting

## Active tasks and handoffs

- ST-002 to ST-007: preliminary backend imported from Claude's supplied patch; REVIEW. Python compilation and two supplied unit tests executed successfully in isolation. Database, live GitHub import, real embeddings, and end-to-end matching remain unverified. Antigravity should run and validate the backend locally, fix runtime errors, and implement the frontend (ST-008).

For each claim add: task ID, contributor, branch, status and planned scope. On handoff add commit/PR, verification results, blockers and next action. Keep the board current; do not overwrite active work without coordinating with Om.

## Completed setup

- Initial README with product vision and planned architecture created.
- Shared collaboration instructions and decision log established.
