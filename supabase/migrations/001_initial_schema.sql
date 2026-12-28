-- Enable UUID generation
create extension if not exists "pgcrypto";

-- 1. Customers
create table if not exists customers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null unique,
  created_at timestamptz not null default now()
);

-- 2. Support Tickets
create table if not exists tickets (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references customers(id) on delete cascade,
  subject text not null,
  description text not null,
  category text check (category in (
    'Billing',
    'Technical Support',
    'Account Issues',
    'Refunds',
    'Product Issues',
    'General Enquiries'
  )),
  priority text check (priority in ('Low', 'Medium', 'High', 'Critical')),
  sentiment text check (sentiment in (
    'Positive',
    'Neutral',
    'Negative',
    'Urgent/Frustrated'
  )),
  status text not null default 'Open' check (status in (
    'Open',
    'In Progress',
    'Waiting for Customer',
    'Resolved'
  )),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_tickets_status on tickets(status);
create index if not exists idx_tickets_category on tickets(category);
create index if not exists idx_tickets_priority on tickets(priority);
create index if not exists idx_tickets_created_at on tickets(created_at desc);

-- 3. Ticket Messages (Conversation Thread)
create table if not exists ticket_messages (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references tickets(id) on delete cascade,
  sender_type text not null check (sender_type in ('customer', 'agent')),
  content text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_ticket_messages_ticket_id on ticket_messages(ticket_id);

-- 4. AI Issue Analyses
create table if not exists ai_analyses (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references tickets(id) on delete cascade,
  problem_summary text not null,
  customer_requirements jsonb not null default '[]'::jsonb,
  recommended_steps jsonb not null default '[]'::jsonb,
  model_used text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_ai_analyses_ticket_id on ai_analyses(ticket_id);

-- 5. AI Response Drafts & Validation Results
create table if not exists ai_response_drafts (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references tickets(id) on delete cascade,
  content text not null,
  status text not null default 'draft' check (status in ('draft', 'approved', 'rejected')),
  validation_result jsonb,
  model_used text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_ai_response_drafts_ticket_id on ai_response_drafts(ticket_id);

-- 6. Support Policies
create table if not exists support_policies (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default 'General' check (category in (
    'General',
    'Billing',
    'Technical Support',
    'Account Issues',
    'Refunds',
    'Product Issues',
    'General Enquiries'
  )),
  content text not null,
  is_active boolean not null default true,
  updated_at timestamptz not null default now()
);

-- 7. AI Usage Logs (LiteLLM Telemetry)
create table if not exists ai_usage_logs (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid references tickets(id) on delete set null,
  operation text not null check (operation in (
    'classification',
    'analysis',
    'response_generation',
    'validation'
  )),
  model_alias text not null,
  model_used text not null,
  prompt_tokens integer not null default 0,
  completion_tokens integer not null default 0,
  total_tokens integer not null default 0,
  latency_ms integer not null default 0,
  estimated_cost_usd numeric(10, 6) not null default 0,
  status text not null check (status in ('success', 'failure')),
  error_message text,
  created_at timestamptz not null default now()
);

create index if not exists idx_ai_usage_logs_created_at on ai_usage_logs(created_at desc);

-- Enable Row Level Security (RLS) on all tables
-- Server-side Next.js API routes use SUPABASE_SERVICE_ROLE_KEY, which bypasses RLS.
-- Direct browser access via anon key is blocked by default until policies are added.
alter table customers enable row level security;
alter table tickets enable row level security;
alter table ticket_messages enable row level security;
alter table ai_analyses enable row level security;
alter table ai_response_drafts enable row level security;
alter table support_policies enable row level security;
alter table ai_usage_logs enable row level security;

-- Starter Support Policies Seed
insert into support_policies (title, category, content, is_active)
values
  (
    'Duplicate Charge & Refund Timeline',
    'Refunds',
    'Confirmed duplicate charges are eligible for a full refund to the original payment method within 5–7 business days. Always request the transaction ID or last 4 digits of the card.',
    true
  ),
  (
    'Tone & Empathy Guidelines',
    'General',
    'Always acknowledge the customer''s frustration empathetically, avoid blaming the user, provide clear next steps, and never promise unverified ETAs or unauthorized credits.',
    true
  );
