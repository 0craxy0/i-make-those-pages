-- Lets the private preview page run real inspections through the owner's own Supabase login.
create extension if not exists pg_net;

create or replace function public.preview_start(p_url text)
returns bigint language sql security definer set search_path = '' as $$
  select net.http_post(
    url := 'https://wydreptloanesxblcdra.supabase.co/functions/v1/roast',
    body := jsonb_build_object('url', left(p_url, 500)),
    headers := '{"Content-Type":"application/json"}'::jsonb,
    timeout_milliseconds := 60000
  );
$$;

create or replace function public.preview_get(p_id bigint)
returns jsonb language sql security definer set search_path = '' as $$
  select coalesce(
    (select jsonb_build_object('done', true, 'status', r.status_code, 'body', r.content, 'failed', r.timed_out or r.error_msg is not null)
     from net._http_response r where r.id = p_id),
    jsonb_build_object('done', false));
$$;

revoke all on function public.preview_start(text) from public, anon, authenticated;
revoke all on function public.preview_get(bigint) from public, anon, authenticated;
