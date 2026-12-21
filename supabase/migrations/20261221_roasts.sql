-- Website roaster: remembers a day's roasts so repeats are free, and keeps the bill capped.
create table public.roasts (
  id bigint generated always as identity primary key,
  url text not null check (char_length(url) <= 500),
  ip_hash text,
  result jsonb,
  created_at timestamptz not null default now()
);
create index roasts_url_idx on public.roasts (url, created_at desc);
create index roasts_created_idx on public.roasts (created_at);

-- Same lock-down as the other tables: RLS on, no policies, only the service role gets in.
alter table public.roasts enable row level security;
revoke all on public.roasts from anon, authenticated;

-- 5 per visitor per hour, 300 a day in total. Change the 300 to raise or lower the most it can cost.
create or replace function public.start_roast(p_url text, p_ip_hash text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_id bigint;
  v_result jsonb;
begin
  select result into v_result from roasts
    where url = p_url and result is not null and created_at > now() - interval '24 hours'
    order by created_at desc limit 1;
  if v_result is not null then return jsonb_build_object('result', v_result); end if;

  perform pg_advisory_xact_lock(hashtext('start_roast')); -- one at a time, so a burst can't slip past the limits
  delete from roasts where created_at < now() - interval '30 days';
  update roasts set ip_hash = null where ip_hash is not null and created_at < now() - interval '24 hours';
  if (select count(*) from roasts where ip_hash = p_ip_hash and created_at > now() - interval '1 hour') >= 5 then
    raise exception 'rate_limited';
  end if;
  if (select count(*) from roasts where created_at > now() - interval '24 hours') >= 300 then
    raise exception 'daily_cap';
  end if;
  insert into roasts (url, ip_hash) values (p_url, p_ip_hash) returning id into v_id;
  return jsonb_build_object('id', v_id);
end $$;

revoke all on function public.start_roast(text, text) from public, anon, authenticated;
grant execute on function public.start_roast(text, text) to service_role;
