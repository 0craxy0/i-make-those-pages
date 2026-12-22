-- Where an order came from, so prank orders and repeat senders are easy to spot.
-- Kept apart from orders so the buyer's page can never show it.
create table public.order_senders (
  order_id uuid primary key references public.orders(id) on delete cascade,
  device text check (char_length(device) <= 60),
  language text check (char_length(language) <= 35),
  country text check (char_length(country) = 2),
  connection text check (char_length(connection) <= 64), -- keyed hash, never the IP address
  created_at timestamptz not null default now()
);
create index order_senders_connection_idx on public.order_senders (connection);
create index order_senders_created_idx on public.order_senders (created_at);

alter table public.order_senders enable row level security;
revoke all on public.order_senders from anon, authenticated;

-- Saves one, and clears anything older than 90 days.
create function public.save_order_sender(p_ref text, p_device text, p_language text, p_country text, p_connection text)
returns void language plpgsql security definer set search_path = public as $$
begin
  delete from order_senders where created_at < now() - interval '90 days';
  insert into order_senders (order_id, device, language, country, connection)
    select id, p_device, p_language, p_country, p_connection from orders where ref = p_ref
    on conflict (order_id) do nothing;
end $$;

-- What the admin page shows: the details, plus other orders sent from the same connection.
create function public.owner_order_sender(p_ref text)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('device', s.device, 'language', s.language, 'country', s.country, 'known', s.connection is not null,
    'same', coalesce((select jsonb_agg(jsonb_build_object('ref', o2.ref, 'email', o2.email) order by o2.created_at desc)
      from order_senders s2 join orders o2 on o2.id = s2.order_id
      where s2.connection = s.connection and s2.order_id <> s.order_id
        and s2.created_at > now() - interval '90 days'), '[]'::jsonb))
  from orders o join order_senders s on s.order_id = o.id
  where o.ref = p_ref and s.created_at > now() - interval '90 days';
$$;

revoke all on function public.save_order_sender(text, text, text, text, text) from public, anon, authenticated;
revoke all on function public.owner_order_sender(text) from public, anon, authenticated;
grant execute on function public.save_order_sender(text, text, text, text, text) to service_role;
grant execute on function public.owner_order_sender(text) to service_role;
