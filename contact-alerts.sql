-- Apply after launch.sql. Only new enquiries enter the alert queue.
begin;
create table if not exists public.kds_contact_alerts (
  submission_id uuid primary key references public.kds_contact_submissions(id) on delete cascade,
  state text not null default 'pending'
    check (state in ('pending', 'sending', 'provider_accepted', 'needs_review')),
  updated_at timestamptz not null default now()
);
alter table public.kds_contact_alerts enable row level security;
revoke all on public.kds_contact_alerts from public, anon, authenticated;
grant select, update(state, updated_at) on public.kds_contact_alerts to service_role;

create or replace function public.kds_queue_contact_alert() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.kds_contact_alerts(submission_id) values(new.id)
    on conflict do nothing;
  return new;
end $$;
revoke all on function public.kds_queue_contact_alert() from public, anon, authenticated;
drop trigger if exists kds_queue_contact_alert on public.kds_contact_submissions;
create trigger kds_queue_contact_alert after insert on public.kds_contact_submissions
for each row execute function public.kds_queue_contact_alert();
commit;
