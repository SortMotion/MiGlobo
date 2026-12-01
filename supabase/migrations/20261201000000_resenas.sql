-- MiGlobo · Reseñas de tiendas (RF-36)
-- Quien ya recibió un apartado de una tienda puede calificarla con 1 a 5 estrellas y un
-- comentario. Una reseña por persona y tienda: si vuelve a opinar, se actualiza la suya.

-- ─── 1. Tabla ─────────────────────────────────────────────────────────
create table public.resenas (
  id uuid primary key default gen_random_uuid(),
  tienda_id uuid not null references public.tiendas (id) on delete cascade,
  autor_id uuid not null default auth.uid() references public.perfiles (id) on delete cascade,
  estrellas smallint not null check (estrellas between 1 and 5),
  comentario text check (length(comentario) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (tienda_id, autor_id)
);

create index on public.resenas (tienda_id);

-- ─── 2. ¿El usuario ya recibió algo de esta tienda? ───────────────────
create function public.puede_resenar(p_tienda uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.apartados
    where tienda_id = p_tienda and comprador_id = auth.uid() and estado = 'entregado'
  );
$$;

-- ─── 3. Seguridad (RLS) ───────────────────────────────────────────────
alter table public.resenas enable row level security;

create policy "resenas: lectura pública" on public.resenas for select using (true);
create policy "resenas: quien recibió un apartado opina" on public.resenas
  for insert with check (autor_id = auth.uid() and public.puede_resenar(tienda_id));
create policy "resenas: cada quien edita la suya" on public.resenas
  for update using (autor_id = auth.uid())
  with check (autor_id = auth.uid() and public.puede_resenar(tienda_id));
create policy "resenas: cada quien borra la suya" on public.resenas
  for delete using (autor_id = auth.uid());

-- ─── 4. Permisos ──────────────────────────────────────────────────────
grant select on public.resenas to anon, authenticated;
grant insert, update, delete on public.resenas to authenticated;

revoke execute on function public.puede_resenar(uuid) from public, anon;
grant execute on function public.puede_resenar(uuid) to authenticated;
