-- Registro de visitas a tienda (producto_id IS NULL) y a producto (producto_id IS NOT NULL).
create table public.visitas (
  id uuid primary key default gen_random_uuid(),
  tienda_id uuid not null references public.tiendas (id) on delete cascade,
  producto_id uuid references public.productos (id) on delete cascade,
  visitante_id uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create index idx_visitas_tienda_created on public.visitas (tienda_id, created_at desc);
create index idx_visitas_producto_created on public.visitas (producto_id, created_at desc)
  where producto_id is not null;

alter table public.visitas enable row level security;

create policy "visitas: dueño lee las de su tienda"
  on public.visitas for select
  using (public.es_mi_tienda(tienda_id));

create or replace function public.registrar_visita(
  p_tienda uuid,
  p_producto uuid default null
) returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_producto_valido boolean;
begin
  if not exists (select 1 from public.tiendas where id = p_tienda) then
    raise exception 'Tienda no encontrada';
  end if;

  if p_producto is not null then
    select exists (
      select 1 from public.productos
      where id = p_producto and tienda_id = p_tienda
    ) into v_producto_valido;

    if not v_producto_valido then
      raise exception 'El producto no pertenece a la tienda indicada';
    end if;
  end if;

  insert into public.visitas (tienda_id, producto_id, visitante_id)
  values (p_tienda, p_producto, auth.uid());
end;
$$;

grant execute on function public.registrar_visita(uuid, uuid) to anon, authenticated;

create or replace function public.metricas_semana(p_tienda uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_desde timestamptz := now() - interval '7 days';
  v_visitas_tienda integer := 0;
  v_visitas_productos integer := 0;
  v_apartados_semana integer := 0;
  v_unidades_semana integer := 0;
  v_top_productos jsonb := '[]'::jsonb;
begin
  if not public.es_mi_tienda(p_tienda) then
    raise exception 'No autorizado para consultar métricas de esta tienda';
  end if;

  select count(*)::integer
    into v_visitas_tienda
  from public.visitas
  where tienda_id = p_tienda
    and producto_id is null
    and created_at >= v_desde;

  select count(*)::integer
    into v_visitas_productos
  from public.visitas
  where tienda_id = p_tienda
    and producto_id is not null
    and created_at >= v_desde;

  select
    count(*)::integer,
    coalesce(sum(cantidad), 0)::integer
    into v_apartados_semana, v_unidades_semana
  from public.apartados
  where tienda_id = p_tienda
    and estado <> 'cancelado'
    and created_at >= v_desde;

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'producto_id', sub.producto_id,
        'nombre', sub.nombre,
        'foto_url', sub.foto_url,
        'visitas', sub.visitas
      )
      order by sub.visitas desc, sub.nombre asc
    ),
    '[]'::jsonb
  )
    into v_top_productos
  from (
    select
      pr.id as producto_id,
      pr.nombre,
      pr.foto_url,
      count(*)::integer as visitas
    from public.visitas v
    join public.productos pr on pr.id = v.producto_id
    where v.tienda_id = p_tienda
      and v.producto_id is not null
      and v.created_at >= v_desde
    group by pr.id, pr.nombre, pr.foto_url
    order by visitas desc, pr.nombre asc
    limit 10
  ) sub;

  return jsonb_build_object(
    'visitas_tienda', v_visitas_tienda,
    'visitas_productos', v_visitas_productos,
    'apartados_semana', v_apartados_semana,
    'unidades_semana', v_unidades_semana,
    'productos_mas_vistos', v_top_productos
  );
end;
$$;

grant execute on function public.metricas_semana(uuid) to authenticated;
