# DeFAI Risk & Yield Optimizer Agent

A production-style **AI + Crypto + Vector DB** project that demonstrates how an AI agent can analyze DeFi yield opportunities using deterministic risk scoring, RAG over protocol/audit documents, vector search, wallet/RPC data, and a full-stack dashboard.

---

## 1. What This Project Does

A user can ask natural-language DeFi questions such as:

```text
Find the safest stablecoin yield strategy under 8% APY on Arbitrum.
```

The system then:

1. Reads available DeFi vaults from Postgres.
2. Parses the user question for constraints such as max APY.
3. Searches protocol/audit/risk documents from Qdrant vector DB.
4. Runs deterministic risk scoring on every vault.
5. Combines structured vault data + vector search evidence.
6. Sends the grounded context to the LLM.
7. Returns a conservative recommendation with risks and transaction plan.

This is a **DeFAI agent**: a DeFi AI agent that can reason over on-chain data, off-chain protocol documentation, risk reports, and user intent.

---

## 2. High-Level Architecture

```text
+----------------------------+
|        User / Browser       |
+-------------+--------------+
              |
              v
+----------------------------+
|      Next.js Frontend       |
| - Ask AI questions          |
| - Show vaults               |
| - Show recommendation       |
+-------------+--------------+
              |
              v
+----------------------------+
|   Express TypeScript API    |
| - REST APIs                 |
| - Validation with Zod       |
| - Security middleware       |
+-------------+--------------+
              |
              v
+--------------------------------------------------+
|              AI Agent Orchestrator               |
|                                                  |
|  1. Intent / constraint extraction               |
|  2. Vault lookup                                 |
|  3. Vector DB retrieval                          |
|  4. Risk scoring                                 |
|  5. LLM reasoning                                |
|  6. Recommendation + transaction plan            |
+-------------+----------------+-------------------+
              |                |
              v                v
+---------------------+   +------------------------+
|      Postgres       |   |     Qdrant Vector DB    |
| - Vault metadata    |   | - Protocol docs         |
| - APY / TVL         |   | - Audit summaries       |
| - Risk reports      |   | - Governance notes      |
+---------------------+   | - Exploit/risk notes    |
                          +------------------------+
              |
              v
+----------------------------+
| Ethereum / Arbitrum RPC    |
| - Wallet balance checks    |
| - Future tx simulation     |
+----------------------------+
```

---

## 3. Services in Docker Compose

```text
postgres  -> Stores vault metadata and generated risk reports
qdrant    -> Vector database for RAG retrieval
redis     -> Cache/rate-limit layer placeholder
api       -> Backend AI agent API
web       -> Next.js frontend
```

Ports:

```text
Frontend:   http://localhost:3000
API:        http://localhost:8080
Qdrant UI:  http://localhost:6333/dashboard
Postgres:   localhost:5432
Redis:      localhost:6379
```

---

## 4. Repository Structure

```text
defai-agent/
├── apps/
│   ├── api/
│   │   ├── src/
│   │   │   ├── agent/defaiAgent.ts
│   │   │   ├── chains/wallet.ts
│   │   │   ├── db/pool.ts
│   │   │   ├── db/vaultRepo.ts
│   │   │   ├── risk/scorer.ts
│   │   │   ├── vector/qdrant.ts
│   │   │   ├── config.ts
│   │   │   └── server.ts
│   │   ├── Dockerfile
│   │   ├── package.json
│   │   └── tsconfig.json
│   └── web/
│       ├── app/layout.tsx
│       ├── app/page.tsx
│       ├── app/style.css
│       ├── Dockerfile
│       ├── package.json
│       └── next.config.ts
├── infra/postgres/init.sql
├── scripts/ingest-sample.sh
├── docker-compose.yml
├── .env.example
├── package.json
└── README.md
```

---

## 5. Environment Setup

Create the `.env` file in the project root:

```bash
cat > .env <<'ENV'
OPENAI_API_KEY=replace_with_your_openai_key
RPC_URL=https://arb1.arbitrum.io/rpc

POSTGRES_HOST=postgres
POSTGRES_PORT=5432
POSTGRES_DB=defai
POSTGRES_USER=defai
POSTGRES_PASSWORD=defai

QDRANT_URL=http://qdrant:6333
PORT=8080
ENV
```

For local testing without real LLM calls, you can temporarily use:

```bash
OPENAI_API_KEY=dummy
```

However, `/agent/query` requires a valid OpenAI key if you want real AI responses.

---

## 6. Run the Project

```bash
docker compose up --build
```

Open:

```text
Frontend: http://localhost:3000
API:      http://localhost:8080/health
Qdrant:   http://localhost:6333/dashboard
```

Health check:

```bash
curl http://localhost:8080/health
```

Expected response:

```json
{
  "status": "UP"
}
```

---

## 7. Common Docker Issue: Missing `.env`

If you see:

```text
env file .env not found
```

Create `.env` in the same directory as `docker-compose.yml`:

```bash
cd /home/keanu-xbox/Downloads/defai-agent
cat > .env <<'ENV'
OPENAI_API_KEY=replace_with_your_openai_key
RPC_URL=https://arb1.arbitrum.io/rpc
POSTGRES_HOST=postgres
POSTGRES_PORT=5432
POSTGRES_DB=defai
POSTGRES_USER=defai
POSTGRES_PASSWORD=defai
QDRANT_URL=http://qdrant:6333
PORT=8080
ENV
```

Then rerun:

```bash
docker compose up --build
```

---

## 8. Demo Flow

### Step 1: Start containers

```bash
docker compose up --build
```

### Step 2: Check API health

```bash
curl http://localhost:8080/health
```

### Step 3: List seeded vaults

```bash
curl http://localhost:8080/vaults
```

The vault data comes from:

```text
infra/postgres/init.sql
```

### Step 4: Ingest sample document into Qdrant

```bash
chmod +x scripts/ingest-sample.sh
./scripts/ingest-sample.sh
```

This sends a protocol/audit/risk document to `POST /ingest`. The backend embeds the text and stores it in Qdrant.

### Step 5: Ask the DeFAI agent

```bash
curl -X POST http://localhost:8080/agent/query \
  -H "Content-Type: application/json" \
  -d '{"question":"Find the safest stablecoin yield strategy under 8% APY on Arbitrum"}'
```

Expected output shape:

```json
{
  "recommendation": "...",
  "rankedVaults": [],
  "risks": [],
  "transactionPlan": []
}
```

---

## 9. AI Agent Architecture in Detail

The main AI agent lives in:

```text
apps/api/src/agent/defaiAgent.ts
```

Main function:

```ts
answerYieldQuestion(question: string)
```

Agent execution flow:

```text
User question
   |
   v
Parse constraints
   |
   v
Load matching vaults from Postgres
   |
   v
Search relevant documents from Qdrant
   |
   v
Run deterministic risk scoring
   |
   v
Save risk report to Postgres
   |
   v
Build grounded LLM prompt
   |
   v
Call OpenAI model
   |
   v
Return JSON recommendation
```

If the user asks for yield under `8%`, the agent extracts `maxApy = 8` and filters vaults before the LLM sees the candidates. This reduces hallucination and prevents the model from recommending vaults outside user constraints.

---

## 10. RAG Architecture

RAG means **Retrieval-Augmented Generation**.

Instead of sending only the user question to the LLM, the system first retrieves relevant evidence from a knowledge base.

The knowledge base can include:

```text
Protocol documentation
Audit summaries
Governance proposals
Exploit postmortems
Risk notes
Admin key disclosures
Oracle dependency notes
Bridge exposure notes
```

RAG flow:

```text
Document text
   |
   v
Embedding model
   |
   v
Vector representation
   |
   v
Qdrant collection
   |
   v
User question
   |
   v
Question embedding
   |
   v
Vector similarity search
   |
   v
Relevant risk/audit context
   |
   v
LLM prompt
   |
   v
Grounded answer
```

Without RAG, the LLM may provide generic DeFi advice. With RAG, the answer can be grounded in audit notes, protocol docs, bridge warnings, governance risks, oracle dependencies, and exploit history.

---

## 11. Vector DB Design

The vector database used here is **Qdrant**.

File:

```text
apps/api/src/vector/qdrant.ts
```

Qdrant stores documents as vectors plus metadata payload.

Example stored document:

```json
{
  "id": 10,
  "text": "Aave risk notes and audit summary...",
  "source": "audit",
  "protocol": "Aave"
}
```

Payload fields:

```text
id          Unique document ID
text        Original risk/audit/protocol text
source      audit/docs/governance/postmortem
protocol    Aave, Curve, Yearn, etc.
```

Vector search is semantic. A user can ask about “oracle manipulation,” and the search can still retrieve documents mentioning “price feed dependency,” “TWAP risk,” “Chainlink assumptions,” or “liquidity depth.”

---

## 12. How AI Agent + Vector DB Merge Together

The vector DB does not replace the LLM. They work together:

```text
Vector DB = memory + evidence retrieval
LLM       = reasoning + explanation + recommendation
Rules     = deterministic guardrails
Postgres  = structured source of truth
```

The final LLM prompt contains:

```text
1. User question
2. Filtered vault candidates from Postgres
3. Deterministic risk scores
4. Retrieved Qdrant evidence
5. Conservative DeFi analyst instruction
6. JSON response format requirement
```

This makes the LLM behave like a DeFi analyst rather than a generic chatbot.

---

## 13. Risk Scoring Engine

File:

```text
apps/api/src/risk/scorer.ts
```

The deterministic risk engine scores vaults before the LLM responds.

Example risk factors:

```text
High APY
Low TVL
No audit
Long lockup
High protocol risk level
```

Why deterministic scoring matters:

```text
LLMs are probabilistic.
Financial safety checks should not rely only on LLM reasoning.
Rules provide guardrails.
The LLM explains the result; it should not be the only risk engine.
```

---

## 14. Postgres Schema

Postgres stores structured DeFi data.

File:

```text
infra/postgres/init.sql
```

Main tables:

```text
vaults
risk_reports
```

Vaults table:

```text
id
protocol
chain
asset
apy
tvl
risk_level
audit_status
lockup_days
created_at
```

Risk reports table:

```text
id
vault_id
score
reasoning
evidence
created_at
```

This is useful for audit history, explanations, compliance trail, debugging AI decisions, and monitoring model drift.

---

## 15. API Endpoints

### Health Check

```bash
curl http://localhost:8080/health
```

### List Vaults

```bash
curl http://localhost:8080/vaults
curl "http://localhost:8080/vaults?maxApy=8"
```

### Ask AI Agent

```bash
curl -X POST http://localhost:8080/agent/query \
  -H "Content-Type: application/json" \
  -d '{"question":"Find the safest stablecoin yield strategy under 8% APY on Arbitrum"}'
```

### Ingest Document into Vector DB

```bash
curl -X POST http://localhost:8080/ingest \
  -H "Content-Type: application/json" \
  -d '{
    "id": 10,
    "protocol": "Aave",
    "source": "audit",
    "text": "Aave has mature lending markets, multiple audits, oracle dependencies, governance-controlled parameters, and liquidation risk during volatility."
  }'
```

### Wallet Balance

```bash
curl http://localhost:8080/wallet/0x0000000000000000000000000000000000000000/balance
```

---

## 16. Frontend Flow

The frontend lives in:

```text
apps/web/app/page.tsx
```

It provides a simple UI to:

```text
Ask DeFi questions
Call backend agent API
Display AI recommendation
Show returned JSON response
```

Production frontend improvements:

```text
Wallet connect with Wagmi/RainbowKit
Vault cards
Risk badges
Portfolio table
Transaction simulation preview
Approval warnings
Agent chat history
Strategy comparison charts
```

---

## 17. Production-Grade Improvements

### Security

```text
Add JWT/session authentication
Add Sign-In with Ethereum
Validate wallet ownership
Add rate limits
Add request signing
Add API key management
Never auto-execute transactions without explicit user approval
```

### DeFi Safety

```text
Add Tenderly simulation
Add eth_call transaction simulation
Add allowance checks
Add slippage limits
Add protocol allowlist
Add denylist for hacked protocols
Add bridge exposure detection
Add oracle dependency scoring
```

### Data Pipeline

```text
Add DefiLlama integration
Add The Graph subgraph indexing
Add Aave/Curve/Yearn protocol APIs
Add Kafka/BullMQ ingestion jobs
Add scheduled document refresh
Add protocol governance crawler
Add exploit/news ingestion
```

### RAG Improvements

```text
Chunk large documents
Add metadata filters by protocol/source/chain
Add reranking
Add citation IDs
Add document freshness scoring
Add source reliability scoring
Add hallucination checks
```

### Observability

```text
Prometheus metrics
Grafana dashboards
OpenTelemetry tracing
Structured JSON logs
LLM latency metrics
Vector search latency metrics
Risk score distribution metrics
```

### Deployment

```text
Kubernetes manifests
Helm chart
Terraform infrastructure
Managed Postgres
Managed Redis
Qdrant Cloud or self-hosted Qdrant cluster
CI/CD with GitHub Actions
Blue-green deployment
Secrets via Vault or cloud secret manager
```

---

## 18. Production AI Guardrails

For a real DeFi AI agent, never allow the LLM to directly execute funds movement.

Recommended execution model:

```text
LLM suggests strategy
   |
Policy engine validates strategy
   |
Risk engine checks hard limits
   |
Transaction simulator validates outcome
   |
User reviews transaction
   |
Wallet signs transaction
   |
Backend monitors transaction
```

Hard guardrails:

```text
No auto-deposit by default
No unsupported protocol execution
No high-risk vault above user threshold
No contract interaction without simulation
No hidden approvals
No unlimited token approval unless user explicitly accepts
```
---

## 22. Useful Commands

```bash
# Start
docker compose up --build

# Stop
docker compose down

# Reset
docker compose down -v

# Health
curl http://localhost:8080/health

# Vaults
curl http://localhost:8080/vaults

# Ingest sample
chmod +x scripts/ingest-sample.sh
./scripts/ingest-sample.sh

# Ask agent
curl -X POST http://localhost:8080/agent/query \
  -H "Content-Type: application/json" \
  -d '{"question":"Find the safest stablecoin yield strategy under 8% APY on Arbitrum"}'
```
---
