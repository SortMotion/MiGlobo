-- MiGlobo · RF-53 Notificaciones push
-- Es una migración nueva: no toca la de 20261128000000.

-- ─── 1. Tokens de notificación de cada celular ────────────────────────
-- Un token = un celular. Si alguien más entra en el mismo celular, el token pasa a su cuenta.
create table if not exists public.push_tokens (
  token text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  plataforma text,
  updated_at timestamptz not null default now()
);

create index if not exists push_tokens_user_id_idx on public.push_tokens (user_id);

-- RLS sin políticas: la app NO lee ni escribe esta tabla directo.
-- Solo las funciones de abajo y la Edge Function (llave de servidor) pueden usarla.
alter table public.push_tokens enable row level security;

-- ─── 2. Registrar y quitar el token (lo llama la app) ─────────────────
create or replace function public.registrar_push_token(p_token text, p_plataforma text default null)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then
    raise exception 'Inicia sesión';
  end if;
  if p_token !~ '^Expo(nent)?PushToken\[.+\]$' then
    raise exception 'Token de notificaciones inválido';
  end if;
  insert into public.push_tokens (token, user_id, plataforma)
  values (p_token, auth.uid(), p_plataforma)
  on conflict (token) do update
    set user_id = auth.uid(), plataforma = excluded.plataforma, updated_at = now();
end;
$$;

create or replace function public.quitar_push_token(p_token text)
returns void
language sql security definer set search_path = '' as $$
  delete from public.push_tokens where token = p_token and user_id = auth.uid();
$$;

-- ─── 3. Para no avisar dos veces lo mismo ─────────────────────────────
alter table public.apartados add column if not exists avisado_at timestamptz;
alter table public.tiendas add column if not exists avisado_campus_at timestamptz;

-- ─── 4. Permisos ──────────────────────────────────────────────────────
revoke execute on function public.registrar_push_token(text, text) from public, anon;
revoke execute on function public.quitar_push_token(text) from public, anon;
grant execute on function public.registrar_push_token(text, text) to authenticated;
grant execute on function public.quitar_push_token(text) to authenticated;
