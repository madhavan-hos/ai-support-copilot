# AI Customer Support Copilot

A human-in-the-loop AI customer support workspace built with **Next.js (App Router + TypeScript)**, **Supabase PostgreSQL**, and **LiteLLM Proxy Server** as the centralized LLM Gateway.

Instead of allowing an autonomous chatbot to send unreviewed replies, this application assists support agents by classifying incoming tickets, analyzing customer issues, drafting policy-aware responses (streamed in real time), and validating drafts for relevance, completeness, tone, and policy consistency before a human agent approves and sends them.

---

## Key Features

- **Dashboard:** Ticket KPIs (`Total`, `Open`, `Resolved`, `High/Critical`), category distribution, recent activity, and AI usage snapshot.
- **Ticket Management:** Create, view, search, filter, and update customer support tickets (`Status`, `Category`, `Priority`).
- **AI Ticket Classification (`support-fast`):** Automatically detects category, priority, and sentiment with Zod-validated structured JSON output.
- **AI Issue Analysis (`support-reasoning`):** Generates a concise problem summary, customer requirements, and recommended next steps.
- **AI Response Generation (`support-writer`):** Streams professional, empathetic customer-facing replies grounded in active support policies.
- **AI Response Validation (`support-fast`):** Evaluates drafts for relevance, completeness, tone, and policy consistency with improvement notes.
- **Human-in-the-Loop Approval:** Only explicitly approved replies are appended to the ticket conversation thread and update ticket status.
- **AI Usage & Cost Tracking:** Logs operation, model alias, actual model, token consumption, latency, estimated cost, and success/failure status in Supabase.

---

## Architecture Overview

```text
┌──────────────────────────────────────────────────────────────────────┐
│                         Browser (Client)                             │
│   Next.js App Router UI (React, TypeScript, Tailwind CSS)            │
│   - Dashboard, Ticket Queue, Ticket Detail & Copilot Workspace       │
│   - Never talks directly to LiteLLM or Supabase Service Role         │
└───────────────────────────────┬──────────────────────────────────────┘
                                │ HTTP / JSON / Stream
                                ▼
┌──────────────────────────────────────────────────────────────────────┐
│                     Next.js Server (Backend)                         │
│   API Routes (/api/tickets, /api/ai/*, /api/usage, /api/dashboard)   │
│                               │                                      │
│   Service Layer (ticketService, aiService, usageService)             │
│   ├── Zod Schemas (src/schemas/support.ts)                           │
│   ├── Supabase Server Client (src/lib/supabase/server.ts)            │
│   └── LiteLLM Gateway Client (src/lib/litellm.ts)                    │
└──────────────┬───────────────────────────────────────┬───────────────┘
               │ SQL / PostgREST                       │ OpenAI-compatible HTTP
               ▼                                       ▼
┌──────────────────────────────┐     ┌─────────────────────────────────┐
│     Supabase PostgreSQL      │     │      LiteLLM Proxy Server       │
│   - customers, tickets       │     │    (Python Gateway Service)     │
│   - ticket_messages          │     │   - Unified API (/v1/chat/...)  │
│   - ai_analyses, drafts      │     │   - Model Aliases & Routing     │
│   - support_policies         │     │   - Retries & Fallbacks         │
│   - ai_usage_logs            │     │   - Auth via LITELLM_MASTER_KEY │
└──────────────────────────────┘     └────────────────┬────────────────┘
                                                      │
                                                      ▼
                                         Google Gemini (Primary)
                                      (Extensible to OpenAI / Anthropic)
```

### LiteLLM Model Routing

All LLM requests flow through `src/lib/litellm.ts` using logical model aliases defined in `litellm/config.yaml`:

| AI Operation | Model Alias | Initial Target |
| :--- | :--- | :--- |
| Ticket Classification | `support-fast` | `gemini/gemini-4-helium` |
| Response Validation | `support-fast` | `gemini/gemini-4-helium` |
| Issue Analysis | `support-reasoning` | `gemini/gemini-4-helium` |
| Response Generation (Streamed) | `support-writer` | `gemini/gemini-4-helium` |

---

## Tech Stack

- **Frontend & Backend:** Next.js (App Router), React, TypeScript, Tailwind CSS
- **Validation:** Zod
- **Icons:** Lucide React
- **Database:** Supabase PostgreSQL (with Row Level Security enabled)
- **LLM Gateway:** LiteLLM Proxy Server
- **LLM Provider:** Google Gemini (initial), extensible to OpenAI and Anthropic

---

## Local Setup

### Prerequisites
- Node.js 18+ and npm
- Python 3.10+ with `pip`
- A free [Supabase](https://supabase.com) project
- A Google Gemini API key from [Google AI Studio](https://aistudio.google.com)

### 1. Install Dependencies

```bash
git clone <your-repo-url>
cd ai-support-copilot
npm install
pip install "litellm[proxy]"
```

### 2. Run the Supabase Database Migration

1. Open your Supabase project → **SQL Editor** → **New query**.
2. Paste the contents of `supabase/migrations/001_initial_schema.sql` and click **Run**.
3. Confirm all 7 tables are created and `support_policies` contains the 2 starter policy rows.

### 3. Configure Environment Variables

Copy `.env.example` to `.env.local` and fill in your values:

```bash
cp .env.example .env.local
```

### 4. Start LiteLLM Proxy Server (Terminal 1)

**macOS / Linux:**
```bash
export GEMINI_API_KEY="your-gemini-api-key"
export LITELLM_MASTER_KEY="sk-local-litellm-master-key"
litellm --config litellm/config.yaml --port 4000
```

**Windows (PowerShell):**
```powershell
$env:GEMINI_API_KEY="your-gemini-api-key"
$env:LITELLM_MASTER_KEY="sk-local-litellm-master-key"
& "C:\Users\<USER>\AppData\Roaming\Python\Python312\Scripts\litellm.exe" --config litellm/config.yaml --port 4000
```

Verify the gateway is running:
```bash
curl http://localhost:4000/v1/models -H "Authorization: Bearer sk-local-litellm-master-key"
```

### 5. Start the Next.js Application (Terminal 2)

```bash
npm run dev
```

Open **http://localhost:3000** in your browser.

---

## Environment Variables Reference

Never commit real secrets to Git. Set these in `.env.local` for local development and in your hosting platform (Vercel / Render / Railway) for production.

| Variable | Side | Description |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Supabase project base URL (`https://<ref>.supabase.co`, no trailing slash) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Supabase anonymous/public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only | Supabase service-role key (used only in `src/lib/supabase/server.ts`) |
| `LITELLM_BASE_URL` | Server-only | LiteLLM Proxy Server URL (e.g., `http://localhost:4000`) |
| `LITELLM_MASTER_KEY` | Server-only | Secret bearer token (`sk-...`) matching LiteLLM's `LITELLM_MASTER_KEY` |
| `LITELLM_MODEL_FAST` | Server-only | Logical alias for classification & validation (`support-fast`) |
| `LITELLM_MODEL_REASONING` | Server-only | Logical alias for issue analysis (`support-reasoning`) |
| `LITELLM_MODEL_WRITER` | Server-only | Logical alias for response generation (`support-writer`) |
| `GEMINI_API_KEY` | LiteLLM Proxy | Google Gemini API key (configured on the LiteLLM Proxy host, not Next.js) |

---

## Core API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/dashboard` | Ticket KPIs, category distribution, recent tickets, AI snapshot |
| `GET` | `/api/tickets` | List tickets with optional `status`, `category`, `priority`, `search` filters |
| `POST` | `/api/tickets` | Create a new ticket (upserts customer and saves initial message) |
| `GET` | `/api/tickets/[id]` | Get ticket details, messages, latest AI analysis, and drafts |
| `PATCH` | `/api/tickets/[id]` | Update ticket `status`, `category`, or `priority` |
| `POST` | `/api/tickets/[id]/reply` | Save an approved agent reply and update ticket status |
| `POST` | `/api/ai/classify` | Classify ticket category, priority, and sentiment |
| `POST` | `/api/ai/analyze` | Analyze ticket problem, requirements, and next steps |
| `POST` | `/api/ai/process-ticket` | Orchestrate classification + issue analysis sequentially |
| `POST` | `/api/ai/generate-response` | Stream a policy-grounded customer response |
| `POST` | `/api/ai/validate-response` | Validate draft for relevance, completeness, tone, and policy |
| `GET` | `/api/usage` | Recent LiteLLM request logs and aggregated metrics |

---

## Deployed Links

- **Next.js Frontend & API (Vercel):** [https://ai-support-copilot-theta.vercel.app](https://ai-support-copilot-theta.vercel.app)
- **LiteLLM Proxy Gateway (Render):** [https://ai-support-copilot-p8hc.onrender.com](https://ai-support-copilot-p8hc.onrender.com)
