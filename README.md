# SkillTwin

**From claimed skills to demonstrated capabilities.**

SkillTwin is a proposed AI-powered professional digital twin platform that helps developers and students understand their technical capabilities, discover relevant career opportunities, and plan their professional growth using evidence from their own work.

> Status: Early-stage solo project. Architecture and planned features are described below; implementation and evaluation are in progress.

## The problem

Traditional resumes describe skills using short, self-reported keywords. They often fail to capture transferable capabilities, the depth of a person's project experience, or the relationship between their existing skills and new job requirements.

SkillTwin aims to build an evolving, evidence-backed representation of a person's professional capabilities from their GitHub repositories, resumes, and project documentation. Rather than relying on keyword overlap alone, it uses semantic embeddings to retrieve relevant evidence and identify skill gaps.

## Product vision

| Feature | Description |
| --- | --- |
| Digital twin profile | Build and update a professional profile from user-authorized project evidence. |
| Skill intelligence | Map source code, documentation, and experience to technical skills with traceable evidence. |
| Job matching | Compare role requirements with demonstrated capabilities using semantic retrieval and ranking. |
| Skill gap analysis | Identify requirements for which relevant evidence is weak or missing. |
| Career roadmap | Recommend learning topics and projects based on a chosen target role. |
| Team matching | Future extension: find collaborators with complementary skill coverage. |

## How embeddings power SkillTwin

Embeddings are high-dimensional numerical representations of data that capture semantic relationships. SkillTwin plans to generate text and code embeddings from individual evidence chunks, preserving associated metadata such as repository, file path, language, and source.

For example:

- **Project evidence:** Implemented JWT authentication and automated API endpoint tests.
- **Job requirement:** Experience with secure RESTful services and backend quality assurance.

A semantic retrieval model can surface relevant evidence even when the two descriptions use different terminology. Similarity is a retrieval signal, not proof of proficiency; evidence and confidence should remain visible to the user.

### Planned embedding pipeline

1. Ingest user-authorized GitHub repository files, README documentation, and resume text.
2. Parse code into meaningful units (functions, classes, or modules) and split documents into contextual chunks.
3. Generate normalized embeddings using transformer-based text and code models.
4. Store embeddings alongside their source metadata in PostgreSQL with pgvector.
5. Retrieve relevant evidence for individual skill descriptions and job requirements using cosine similarity.
6. Combine semantic retrieval with lexical matching and evidence-aware ranking.
7. Construct an explainable professional profile and highlight gaps at the requirement level.

Text and code embeddings will be evaluated independently; their vectors will not be directly compared across incompatible embedding spaces.

## Planned architecture

```mermaid
flowchart TD
    A[GitHub repositories] --> D[Ingestion and preprocessing]
    B[Resume and project documents] --> D
    C[User-entered job description] --> E[Requirement extraction]
    D --> F[Code and text chunking]
    F --> G[Embedding engine]
    G --> H[(PostgreSQL + pgvector)]
    E --> I[Semantic and lexical retrieval]
    H --> I
    I --> J[Evidence-aware ranking]
    J --> K[Digital twin and skill profile]
    J --> L[Job match and skill gaps]
    K --> M[Career dashboard]
    L --> M
```

## Proposed technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, Tailwind CSS |
| Backend | Python, FastAPI |
| Embedding models | Sentence Transformers, Hugging Face, code-specific transformer models |
| ML experimentation | PyTorch, NumPy, scikit-learn |
| Data storage | PostgreSQL, pgvector |
| Code parsing | Tree-sitter |
| Integration | GitHub API / OAuth |
| Authentication | OAuth-based authentication and secure application sessions |
| Deployment and CI | Docker, GitHub Actions |

Model selection and deployment choices will be finalized through experiments.

## Machine learning and evaluation

The project will go beyond simply invoking an embedding model. Planned experiments include:

- Comparing transformer-based embedding models for technical evidence retrieval.
- Establishing a TF-IDF or BM25 lexical search baseline.
- Evaluating dense retrieval, hybrid retrieval, and optional reranking.
- Measuring Precision@K, Recall@K, MRR, and nDCG on manually labeled requirement–evidence pairs.
- Measuring embedding inference time, query latency, and index storage requirements.
- Testing robustness against paraphrased job requirements and evaluating false matches.
- Comparing matching performance across held-out repositories and roles.

Results will be documented after experiments are completed. No performance claims are made at this stage.

## Development roadmap

- [ ] Project scaffolding, environment configuration, and tests
- [ ] GitHub and document ingestion
- [ ] Code and text preprocessing
- [ ] Embedding generation and vector storage
- [ ] Evidence retrieval and skill mapping
- [ ] Digital twin profile and evidence dashboard
- [ ] Job matching and skill gap analysis
- [ ] Personalized career roadmap
- [ ] Retrieval benchmarks and model comparison
- [ ] Product deployment and documentation

## Responsible design

SkillTwin is intended as a user-controlled career development tool, not an automated hiring decision system. A missing signal does not establish that a user lacks a skill, and similarity scores do not establish professional competence. Users should be able to review, correct, and delete their evidence. Repository ingestion should respect authorization, access restrictions, and secret-handling requirements.

## Author

**Om Gurao** — [@omgurao9](https://github.com/omgurao9)

Solo AI/ML engineering project.
