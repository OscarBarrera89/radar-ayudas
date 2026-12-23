# Plan: first version

One task, one branch, one pull request. Sizes: S = 20 min, M = 1 h, L = 2 h.

Goal: a first version that works end to end in about two weeks of spare moments.

## Stage 1: something that works

- [x] 1. (S) Create the public repository with the README and these documents.
- [ ] 2. (M) Script that downloads 20 real grants from BDNS and saves them.
- [ ] 3. (M) Extract amount, deadline, who can apply and region with Claude, as structured output.
- [ ] 4. (M) Ask a question in the terminal and get an answer with official links, using those 20 grants.

## Stage 2: a real application

- [ ] 5. (L) NestJS project with hexagonal architecture; move the code from stage 1 into it, with tests.
- [ ] 6. (M) PostgreSQL with pgvector in Docker; store the grants.
- [ ] 7. (L) Load all the grants for Andalusia and the national government, including the attached PDFs.
- [ ] 8. (M) Search by meaning and by filters (region, deadline, who can apply).
- [ ] 9. (M) Simple web page for asking questions.

## Stage 3: prove that it works

- [ ] 10. (M) 20 test questions with known answers.
- [ ] 11. (M) Run the tests and evals in CI.
- [ ] 12. (S) Track the tokens and cost of each question.

## Later

- Deploy to AWS.
- MCP server.
- Rest of Spain, individuals, non-profits, filters, email alerts, BOE.
