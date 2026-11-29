# Enterprise Product & Engineering Roadmap: KiranaFlow (MNC / Scale Grade)

> **Vision**: Transform fragmented FMCG B2B trade into an intelligent, autonomous ordering & supply chain operating system designed for high throughput, zero-downtime, and multi-tenant distributor enterprises.

---

## 🎯 Executive Summary & Architectural Maturity Matrix

| Capability | Current Take-Home Milestone (Phase 1) | Phase 2: Production Hardening (0–3 Months) | Phase 3: Enterprise & MNC Scale (3–6 Months) | Phase 4: Autonomous Commerce (6–12 Months) |
|---|---|---|---|---|
| **Data Layer** | SQLite (`better-sqlite3` + `/tmp` serverless replication) | Cloud Native Postgres (Supabase/Neon/AWS Aurora) with connection pooling (PgBouncer) | Distributed multi-tenant DB with read-replicas, row-level security (RLS), and point-in-time recovery | Event sourcing with Kafka/Debezium for distributed inventory & CDC |
| **AI Capture** | OpenAI Chat Completions + Regex Fallback | Multi-LLM Routing (Gemini 1.5 Flash + GPT-4o-mini) + fine-tuned NER extraction | Voice-to-Order audio pipelines (Whisper / Multimodal Gemini) for regional Indian dialects | Predictive reordering (AI auto-generates kirana replenishment carts based on consumption velocity) |
| **Catalog Matching** | Client/Memory Fuse.js (`includeScore`, 3 thresholds) | PostgreSQL `pg_trgm` + Vector Embeddings (`pgvector`) for semantic SKU lookup | Hybrid Search: BM25 lexical + dense vector embeddings with re-ranking (Cohere/Cross-Encoder) | Regional dialect alias learning: AI learns hyper-local slang automatically from confirmed manual fixes |
| **Security & Auth** | NextAuth.js v5 (JWT + Credentials + bcrypt) | OAuth2 + OTP-based WhatsApp/SMS login + Session revocation list in Redis | Enterprise SSO (SAML 2.0 / Okta / Azure AD), granular RBAC (Area Managers, Cashiers, Auditors) | SOC2 Type II, ISO 27001, audit log immutability via append-only audit ledger |
| **Observability** | Vitest unit tests (52 tests) | OpenTelemetry traces + Sentry error monitoring + Datadog APM | SLO/SLA dashboards, automated anomaly detection on order drops or match degradation | AI Model Performance & Drift monitoring (LangSmith / Arize Phoenix) |

---

## 🗺️ Detailed 4-Phase Execution Roadmap

```mermaid
flowchart TD
    subgraph Phase1["Phase 1: Core Foundation (Completed)"]
        P1A["Dual-Role Auth (NextAuth v5)"] --> P1B["AI Line Extraction + Fallback"]
        P1B --> P1C["Threshold-Based Fuzzy Match"]
        P1C --> P1D["Safety Lock Review UI"]
        P1D --> P1E["Admin Dashboard & Status Tracker"]
    end

    subgraph Phase2["Phase 2: Enterprise Hardening (Months 1-3)"]
        P2A["Postgres Migration & RLS"] --> P2B["WhatsApp Business API Ingestion"]
        P2B --> P2C["Multi-LLM Fallback & Latency Optimization"]
        P2C --> P2D["Redis Caching Layer (Upstash/Dragonfly)"]
    end

    subgraph Phase3["Phase 3: MNC Multi-Tenant Architecture (Months 3-6)"]
        P3A["Multi-Distributor Tenant Isolation"] --> P3B["ERP Integrations (SAP, Tally, Zoho Books)"]
        P3B --> P3C["Dynamic Pricing & Bulk Discount Tiering"]
        P3C --> P3D["Regional Voice-to-Order (Hindi, Marathi, Tamil, etc.)"]
    end

    subgraph Phase4["Phase 4: Autonomous Supply Chain (Months 6-12)"]
        P4A["Predictive Kirana Replenishment"] --> P4B["Credit & Working Capital Financing Integrations"]
        P4B --> P4C["Demand Forecasting & Distributor Route Optimization"]
    end

    Phase1 --> Phase2
    Phase2 --> Phase3
    Phase3 --> Phase4
```

---

### Phase 1: Core Foundation & Verification *(Status: Completed)*
- [x] Dual-role authentication (`RETAILER` & `ADMIN`).
- [x] Structured JSON LLM extraction with 1-retry resiliency.
- [x] Regex line-item parser fallback with UI warning banner.
- [x] Inverted confidence scoring with Fuse.js (`matched >= 0.85`, `needs_review 0.5–0.85`, `not_found < 0.5`).
- [x] Review UI with safety lock (order confirm disabled while flagged lines remain unresolved).
- [x] Distributor status update lifecycle (`PENDING` ➔ `DELIVERED`).
- [x] 52 passing Vitest unit & integration tests.
- [x] 1-Click interactive demo accounts for instant reviewer evaluation.

---

### Phase 2: Enterprise Hardening & Real-World Ingestion *(Months 1–3)*

#### 1. Cloud-Native Managed Database
- Transition from embedded SQLite to **PostgreSQL** with connection pooling (e.g. Supabase, Neon, or AWS RDS Aurora).
- Enable **Row-Level Security (RLS)** in PostgreSQL to enforce multi-tenant isolation at the engine level.

#### 2. WhatsApp Business API Ingestion Engine
- Real kirana store owners rarely type into web forms; 90% of ordering in India happens over WhatsApp.
- Implement a WhatsApp webhook endpoint (`/api/webhooks/whatsapp`):
  - Ingests incoming WhatsApp text messages and voice notes.
  - Returns an instant interactive review link or WhatsApp interactive list message with matched SKUs.

#### 3. Multi-LLM Gateway & Cost Optimization
- Implement a fallback model tier:
  - **Tier 1 (Fast & Cheap)**: Google Gemini 1.5 Flash / Groq Llama 3 (sub-200ms latency, \$0.075 / 1M tokens).
  - **Tier 2 (Heavy / Complex)**: GPT-4o-mini / Claude 3.5 Haiku when confidence is marginal.
  - **Tier 3 (Local Fail-safe)**: Regex parser.
- Response caching using Redis (Upstash) for identical order messages.

---

### Phase 3: MNC Scale & Multi-Tenant Operations *(Months 3–6)*

#### 1. Multi-Distributor Hierarchy
- Expand schema from 2-role system to an Enterprise Hierarchy:
  - **Super-Admin / MNC Corporate Brand** (e.g. Unilever, Nestlé, ITC).
  - **Distributor Organization** (franchised warehouse with regional stock).
  - **Area Sales Officers (ASO)** (field agents visiting stores).
  - **Retailers (Kirana Stores)**.

#### 2. ERP & Accounting Software Sync
- In Indian FMCG, Tally and Marg ERP power >80% of distributor billing.
- Build bidirectional connectors:
  - **Tally Prime / Marg ERP XML Connector**: Automatic sync of inventory stocks and invoice generation.
  - **Webhook outbound**: Trigger webhook on `ORDER_CONFIRMED` to dispatch to ERP.

#### 3. Multilingual Voice-to-Order Pipeline
- Regional language audio support:
  - Kirana merchants send 10-second voice notes (*"Bhaiya 10 peti parle g aur 5 kg surf bhej do"*).
  - Webhook feeds audio to OpenAI Whisper / Google Cloud Speech-to-Text with Indian English + Hinglish acoustic models.
  - Feeds transcript directly into KiranaFlow's extraction tier.

---

### Phase 4: Autonomous Supply Chain & Fintech *(Months 6–12)*

#### 1. Predictive "Never-Out-of-Stock" Reordering
- Algorithms track purchase frequency, shelf life, and holiday surges (Diwali, Eid, weddings).
- System sends a proactive prompt to the retailer on Friday morning:
  *"You usually run low on Atta and Sugar by Saturday. Approve 1-click reorder?"*

#### 2. Embedded B2B Trade Credit & BNPL
- Integration with Indian trade-credit providers (e.g. Rupifi, Finagg, KreditBee).
- Retailers qualify for 7-day to 14-day rolling credit limits during checkout, increasing order size and reducing distributor collection friction.

---

## 📐 Enterprise Architecture Principles

1. **Stateless Compute**: Next.js App Router deployed on edge / serverless nodes with zero local state dependencies.
2. **Graceful Degradation**: If third-party AI APIs experience 500 errors or rate limits, the system seamlessly falls back to regex line-splitting without failing customer orders.
3. **Audit Immutability**: All status transitions, price modifications, and catalog changes write to an append-only audit trail with user identity and timestamp.
4. **Idempotent Order Confirmation**: Confirm API checks order idempotency keys to guarantee a double-click on mobile never creates duplicate orders.
