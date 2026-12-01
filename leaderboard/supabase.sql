-- ============================================================================
--  Prince Of Judenau – Online-Bestenliste (Supabase)
--  Einmalig im Supabase-Dashboard unter "SQL Editor" -> "New query" einfügen und "Run" klicken.
-- ============================================================================

create table if not exists public.scores (
  id         bigint generated always as identity primary key,
  name       text   not null check (char_length(name) between 1 and 16),
  levels     int    not null check (levels between 0 and 50),   -- geschaffte Level des Runs
  score      int    not null check (score between 0 and 1000000), -- gesammelte Punkte des Runs
  created_at timestamptz not null default now()
);

create index if not exists scores_by_levels on public.scores (levels desc, score desc);
create index if not exists scores_by_score  on public.scores (score desc);

-- Zeilen-Sicherheit: Jeder darf lesen und eintragen, aber NIEMAND ändern oder löschen
-- (Löschen/Aufräumen nur du selbst im Dashboard unter "Table Editor").
alter table public.scores enable row level security;

drop policy if exists "Bestenliste lesen" on public.scores;
create policy "Bestenliste lesen"
  on public.scores for select
  to anon, authenticated
  using (true);

drop policy if exists "Bestenliste eintragen" on public.scores;
create policy "Bestenliste eintragen"
  on public.scores for insert
  to anon, authenticated
  with check (
    char_length(btrim(name)) between 1 and 16
    and levels between 1 and 50
    and score  between 0 and 1000000
    and score <= levels * 20000          -- grobe Plausibilitätsgrenze gegen Fantasiewerte
  );

grant select, insert on public.scores to anon, authenticated;
