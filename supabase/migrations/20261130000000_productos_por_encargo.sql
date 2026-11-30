-- RF-23: Productos por encargo con fecha de entrega

alter table public.productos
  add column if not exists por_encargo boolean not null default false;

alter table public.apartados
  add column if not exists fecha_entrega date;

drop function if exists public.apartar(uuid, integer, text);

create function public.apartar(
  p_producto uuid,
  p_cantidad integer default 1,
  p_nota text default null,
  p_fecha_entrega date default null
)
returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_producto public.productos;
  v_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Inicia sesión para apartar';
  end if;
  if p_cantidad is null or p_cantidad < 1 then
    raise exception 'La cantidad debe ser al menos 1';
  end if;
  select * into v_producto from public.productos where id = p_producto for update;
  if not found or not v_producto.disponible then
    raise exception 'Este producto ya no está disponible';
  end if;
  if exists (select 1 from public.tiendas where id = v_producto.tienda_id and owner_id = auth.uid()) then
    raise exception 'No puedes apartar en tu propia tienda';
  end if;
  if v_producto.por_encargo then
    if p_fecha_entrega is null then
      raise exception 'Elige una fecha de entrega para este producto por encargo';
    end if;
    if p_fecha_entrega < current_date then
      raise exception 'La fecha de entrega no puede ser en el pasado';
    end if;
  end if;
  if v_producto.stock is not null then
    if v_producto.stock < p_cantidad then
      raise exception 'Solo quedan % piezas', v_producto.stock;
    end if;
    update public.productos set stock = stock - p_cantidad where id = p_producto;
  end if;
  insert into public.apartados (producto_id, tienda_id, comprador_id, cantidad, nota, fecha_entrega)
  values (p_producto, v_producto.tienda_id, auth.uid(), p_cantidad, nullif(trim(p_nota), ''), p_fecha_entrega)
  returning id into v_id;
  return v_id;
end;
$$;

revoke execute on function public.apartar(uuid, integer, text, date) from public, anon;
grant execute on function public.apartar(uuid, integer, text, date) to authenticated;