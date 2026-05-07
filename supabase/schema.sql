-- AI Spend Audit — Supabase schema
-- Run this in the Supabase SQL editor to initialize the database

create extension if not exists "uuid-ossp";

-- Audits table — stores each completed audit
create table if not exists audits (
  id            text primary key,
  created_at    timestamptz not null default now(),
  tool_results  jsonb not null,
  total_monthly_spend    numeric(10,2) not null default 0,
  total_monthly_savings  numeric(10,2) not null default 0,
  total_annual_savings   numeric(10,2) not null default 0,
  ai_summary    text,
  email         text,
  company       text,
  role          text
);

-- Leads table — stores email opt-ins
create table if not exists leads (
  id         bigserial primary key,
  email      text not null,
  audit_id   text references audits(id) on delete set null,
  company    text,
  role       text,
  created_at timestamptz not null default now(),
  unique(email, audit_id)
);

-- RLS policies — audits are publicly readable (shareable links)
alter table audits enable row level security;
alter table leads enable row level security;

-- Anyone can read an audit by ID (shareable public URL)
create policy "Audits are publicly readable"
  on audits for select
  using (true);

-- Only service role can insert/update audits
create policy "Service role can manage audits"
  on audits for all
  using (auth.role() = 'service_role');

-- Only service role can manage leads
create policy "Service role can manage leads"
  on leads for all
  using (auth.role() = 'service_role');

-- Index on created_at for analytics queries
create index if not exists audits_created_at_idx on audits(created_at desc);
create index if not exists leads_email_idx on leads(email);
