-- MiGlobo · Mercado de emprendedores de CUCEI
-- Cómo correrlo: Supabase Dashboard → SQL Editor → pegar todo y ejecutar.
-- Se puede correr en un proyecto nuevo o en el que ya tenía el esquema viejo
-- (WhatsApp/n8n): primero borra lo viejo y luego crea lo nuevo.

-- ─── 1. Quitar el esquema viejo ───────────────────────────────────────
drop view if exists public.pedidos_resumen;
drop table if exists public.entregas, public.pagos, public.pedido_items, public.pedidos,
  public.mensajes, public.clientes, public.productos, public.negocios cascade;
drop function if exists public.registrar_mensaje_whatsapp cascade;
drop function if exists public.clasificar_mensaje cascade;
drop function if exists public.registrar_pedido_ia cascade;
drop function if exists public.registrar_respuesta cascade;
drop function if exists public.es_mi_negocio cascade;
drop function if exists public.tocar_updated_at cascade;
drop type if exists public.canal_tipo, public.mensaje_direccion, public.pedido_estado,
  public.pedido_origen, public.pago_tipo, public.pago_metodo, public.entrega_estado;

-- Y lo de esta versión, por si se corre dos veces.
drop table if exists public.favoritos, public.apartados, public.productos, public.tiendas,
  public.perfiles cascade;
drop function if exists public.crear_perfil cascade;
drop function if exists public.es_mi_tienda cascade;
drop function if exists public.apartar cascade;
drop function if exists public.regresar_stock cascade;
drop function if exists public.contar_seguidores cascade;
drop type if exists public.apartado_estado;

-- ─── 2. Tablas ────────────────────────────────────────────────────────

-- Datos públicos de cada usuario. Se crea sola al registrarse.
create table public.perfiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nombre text not null default 'Alumno CUCEI',
  carrera text,
  created_at timestamptz not null default now()
);

-- Un emprendimiento. Cada usuario puede tener una tienda.
create table public.tiendas (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique default auth.uid() references auth.users (id) on delete cascade,
  nombre text not null check (length(nombre) between 2 and 60),
  descripcion text,
  categoria text not null default 'otros',
  -- Solo dígitos con lada de país: 5213312345678.
  whatsapp text check (whatsapp ~ '^[0-9]{10,15}$'),
  instagram text,
  foto_url text,
  -- Cómo le pueden pagar: 'efectivo', 'transferencia', 'tarjeta'.
  pagos text[] not null default '{efectivo}',
  -- Dónde suele estar (id de un punto del plano: app/src/data/plano-cucei.ts).
  punto_habitual text,
  -- Texto libre: "Lun y Mié de 12 a 2".
  horario text,
  -- Check-in: "Estoy en el campus". Está activo mientras en_campus_hasta > now().
  punto_actual text,
  nota_ubicacion text,
  en_campus_hasta timestamptz,
  created_at timestamptz not null default now()
);

create table public.productos (
  id uuid primary key default gen_random_uuid(),
  tienda_id uuid not null references public.tiendas (id) on delete cascade,
  nombre text not null check (length(nombre) between 2 and 80),
  descripcion text,
  precio numeric(10, 2) not null check (precio >= 0),
  categoria text not null default 'otros',
  foto_url text,
  -- null = sin control de piezas.
  stock integer check (stock >= 0),
  disponible boolean not null default true,
  created_at timestamptz not null default now()
);

create type public.apartado_estado as enum ('pendiente', 'aceptado', 'entregado', 'cancelado');

-- "Lo quiero": un comprador aparta un producto y se ven en el campus.
create table public.apartados (
  id uuid primary key default gen_random_uuid(),
  producto_id uuid not null references public.productos (id) on delete cascade,
  tienda_id uuid not null references public.tiendas (id) on delete cascade,
  comprador_id uuid not null default auth.uid() references public.perfiles (id) on delete cascade,
  cantidad integer not null default 1 check (cantidad between 1 and 20),
  nota text,
  estado public.apartado_estado not null default 'pendiente',
  created_at timestamptz not null default now()
);

-- Tiendas que sigue cada usuario.
create table public.favoritos (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  tienda_id uuid not null references public.tiendas (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, tienda_id)
);

create index on public.productos (tienda_id);
create index on public.apartados (tienda_id, estado);
create index on public.apartados (comprador_id);

-- ─── 3. Perfil automático al registrarse ──────────────────────────────
create function public.crear_perfil() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.perfiles (id, nombre, carrera)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data ->> 'nombre', ''), split_part(new.email, '@', 1)),
    nullif(new.raw_user_meta_data ->> 'carrera', '')
  );
  return new;
end;
$$;

create trigger al_registrarse
  after insert on auth.users
  for each row execute function public.crear_perfil();

-- ─── 4. Apartar (revisa stock y lo descuenta) ─────────────────────────
create function public.apartar(p_producto uuid, p_cantidad integer default 1, p_nota text default null)
returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_producto public.productos;
  v_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Inicia sesión para apartar';
  end if;
  select * into v_producto from public.productos where id = p_producto for update;
  if not found or not v_producto.disponible then
    raise exception 'Este producto ya no está disponible';
  end if;
  if exists (select 1 from public.tiendas where id = v_producto.tienda_id and owner_id = auth.uid()) then
    raise exception 'No puedes apartar en tu propia tienda';
  end if;
  if v_producto.stock is not null then
    if v_producto.stock < p_cantidad then
      raise exception 'Solo quedan % piezas', v_producto.stock;
    end if;
    update public.productos set stock = stock - p_cantidad where id = p_producto;
  end if;
  insert into public.apartados (producto_id, tienda_id, comprador_id, cantidad, nota)
  values (p_producto, v_producto.tienda_id, auth.uid(), p_cantidad, nullif(trim(p_nota), ''))
  returning id into v_id;
  return v_id;
end;
$$;

-- Si se cancela un apartado, las piezas regresan al stock.
create function public.regresar_stock() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.estado = 'cancelado' and old.estado <> 'cancelado' then
    update public.productos set stock = stock + new.cantidad
    where id = new.producto_id and stock is not null;
  end if;
  return new;
end;
$$;

create trigger al_cancelar
  after update of estado on public.apartados
  for each row execute function public.regresar_stock();

-- Cuántos siguen a una tienda (los favoritos de cada quien son privados).
create function public.contar_seguidores(p_tienda uuid) returns integer
language sql stable security definer set search_path = '' as $$
  select count(*)::integer from public.favoritos where tienda_id = p_tienda;
$$;

-- ─── 5. Seguridad (RLS) ───────────────────────────────────────────────
create function public.es_mi_tienda(tid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.tiendas where id = tid and owner_id = auth.uid());
$$;

alter table public.perfiles enable row level security;
alter table public.tiendas enable row level security;
alter table public.productos enable row level security;
alter table public.apartados enable row level security;
alter table public.favoritos enable row level security;

create policy "perfiles: lectura" on public.perfiles for select using (true);
create policy "perfiles: cada quien edita el suyo" on public.perfiles
  for update using (id = auth.uid()) with check (id = auth.uid());

create policy "tiendas: lectura pública" on public.tiendas for select using (true);
create policy "tiendas: el dueño crea" on public.tiendas for insert with check (owner_id = auth.uid());
create policy "tiendas: el dueño edita" on public.tiendas
  for update using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "tiendas: el dueño borra" on public.tiendas for delete using (owner_id = auth.uid());

create policy "productos: lectura pública" on public.productos for select using (true);
create policy "productos: el dueño administra" on public.productos
  for all using (public.es_mi_tienda(tienda_id)) with check (public.es_mi_tienda(tienda_id));

-- Los apartados se crean con la función apartar(); aquí solo leer y cambiar estado.
create policy "apartados: comprador y vendedor leen" on public.apartados
  for select using (comprador_id = auth.uid() or public.es_mi_tienda(tienda_id));
create policy "apartados: comprador y vendedor actualizan" on public.apartados
  for update using (comprador_id = auth.uid() or public.es_mi_tienda(tienda_id));

create policy "favoritos: cada quien los suyos" on public.favoritos
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ─── 6. Fotos (Storage) ───────────────────────────────────────────────
-- Bucket público "fotos". Cada usuario sube a su carpeta: <user id>/archivo.jpg
insert into storage.buckets (id, name, public)
values ('fotos', 'fotos', true)
on conflict (id) do update set public = true;

drop policy if exists "fotos: lectura pública" on storage.objects;
drop policy if exists "fotos: subir a mi carpeta" on storage.objects;
drop policy if exists "fotos: cambiar en mi carpeta" on storage.objects;
drop policy if exists "fotos: borrar de mi carpeta" on storage.objects;

create policy "fotos: lectura pública" on storage.objects
  for select using (bucket_id = 'fotos');
create policy "fotos: subir a mi carpeta" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'fotos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "fotos: cambiar en mi carpeta" on storage.objects
  for update to authenticated
  using (bucket_id = 'fotos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "fotos: borrar de mi carpeta" on storage.objects
  for delete to authenticated
  using (bucket_id = 'fotos' and (storage.foldername(name))[1] = auth.uid()::text);

-- ─── 7. Tiempo real (la lista de apartados se actualiza sola) ─────────
alter publication supabase_realtime add table public.apartados, public.tiendas;

-- ─── 8. Perfiles de usuarios que ya existían antes de esta migración ──
insert into public.perfiles (id, nombre)
select id, coalesce(nullif(raw_user_meta_data ->> 'nombre', ''), split_part(email, '@', 1))
from auth.users
on conflict (id) do nothing;

-- ─── 9. Permisos de tabla (el RLS filtra filas; esto da acceso a las tablas) ───
grant usage on schema public to anon, authenticated;

grant select on public.perfiles, public.tiendas, public.productos to anon, authenticated;
grant update on public.perfiles to authenticated;
grant insert, update, delete on public.tiendas, public.productos to authenticated;
grant select, update on public.apartados to authenticated;
grant select, insert, update, delete on public.favoritos to authenticated;

revoke execute on function public.apartar(uuid, integer, text) from public, anon;
grant execute on function public.apartar(uuid, integer, text) to authenticated;
grant execute on function public.contar_seguidores(uuid) to anon, authenticated;
grant execute on function public.es_mi_tienda(uuid) to anon, authenticated;
