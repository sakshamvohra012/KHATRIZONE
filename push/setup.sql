-- KHATRI ZONE push notifications: run this ONCE in Supabase -> SQL Editor.
-- Before running, replace the two values in the LAST block: YOUR_PROJECT_REF and YOUR_ANON_KEY.

create table if not exists public.kz_push_subs (ns text not null, endpoint text not null, sub jsonb not null, primary key (ns, endpoint));
create table if not exists public.kz_push_jobs (ns text not null, task_id text not null, fire_at timestamptz not null, title text, body text, sent boolean not null default false, primary key (ns, task_id));
alter table public.kz_push_subs enable row level security;
alter table public.kz_push_jobs enable row level security;
drop policy if exists "kz_push_subs_all" on public.kz_push_subs;
drop policy if exists "kz_push_jobs_all" on public.kz_push_jobs;
create policy "kz_push_subs_all" on public.kz_push_subs for all to anon using (true) with check (true);
create policy "kz_push_jobs_all" on public.kz_push_jobs for all to anon using (true) with check (true);
grant all on public.kz_push_subs to anon;
grant all on public.kz_push_jobs to anon;

-- timer: calls the kz-push function every minute
create extension if not exists pg_cron;
create extension if not exists pg_net;
select cron.schedule('kz-push', '* * * * *', $$
  select net.http_post(
    url := 'https://YOUR_PROJECT_REF.supabase.co/functions/v1/kz-push',
    headers := '{"Authorization":"Bearer YOUR_ANON_KEY","Content-Type":"application/json"}'::jsonb,
    body := '{}'::jsonb
  );
$$);
