-- MiGlobo · RF-53 Permisos para la Edge Function "notificar"
--
-- La función usa la llave de servidor (rol service_role). Ese rol se salta el RLS, pero
-- igual necesita permiso sobre las tablas, y este proyecto no lo da solo. Sin esto la
-- función fallaba con "permission denied for table apartados" y no llegaba ningún aviso.
--
-- Solo lo que usa la función (supabase/functions/notificar/index.ts):
--   apartados  → leer el apartado y marcar avisado_at
--   productos, perfiles → nombre del producto y de quien apartó
--   tiendas    → leer la tienda y marcar avisado_campus_at
--   favoritos  → quién sigue la tienda
--   push_tokens → leer los tokens y borrar los que ya no sirven

grant usage on schema public to service_role;

grant select, update on public.apartados to service_role;
grant select on public.productos, public.perfiles to service_role;
grant select, update on public.tiendas to service_role;
grant select on public.favoritos to service_role;
grant select, delete on public.push_tokens to service_role;
