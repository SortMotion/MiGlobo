-- MiGlobo · Datos demo para la presentación
-- Correr DESPUÉS de la migración, en Supabase Dashboard → SQL Editor.
-- Se puede correr varias veces: borra y vuelve a crear las cuentas @miglobo.test.
--
-- Cuentas (contraseña de todas: demo1234):
--   alumno@miglobo.test      → comprador, sin tienda
--   brownies@miglobo.test    → Brownies de la Abuela
--   chilaquiles@miglobo.test → Chilaquiles Express
--   frappes@miglobo.test     → Frappés Beta
--   asesorias@miglobo.test   → Asesorías Ingenio
--   electronica@miglobo.test → Electrónica para tu Proyecto
--   pines@miglobo.test       → Hilos y Pines
--   paca@miglobo.test        → Segunda Vuelta

delete from auth.users where email like '%@miglobo.test';

do $$
declare
  u record;
  v_tienda uuid;
  v_alumno uuid;
  v_brownie uuid;
  -- Pon aquí el WhatsApp de alguien del equipo (ej. '523312345678') para que el botón
  -- de WhatsApp de las tiendas demo funcione. Con null el botón no aparece.
  v_whatsapp text := null;
begin
  -- ─── Usuarios ─────────────────────────────────────────────────────
  for u in
    select * from (values
      ('alumno', 'Alumno Demo', 'Ing. en Computación'),
      ('brownies', 'Mariana López', 'Lic. en Química'),
      ('chilaquiles', 'Jorge Ramírez', 'Ing. Industrial'),
      ('frappes', 'Sofía Hernández', 'Ing. Biomédica'),
      ('asesorias', 'Luis Torres', 'Lic. en Matemáticas'),
      ('electronica', 'Kevin Navarro', 'Ing. en Robótica'),
      ('pines', 'Valeria Gómez', 'Ing. Informática'),
      ('paca', 'Andrea Castillo', 'Ing. Civil')
    ) as t(usuario, nombre, carrera)
  loop
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, email_change, email_change_token_new, recovery_token
    ) values (
      '00000000-0000-0000-0000-000000000000', gen_random_uuid(), 'authenticated', 'authenticated',
      u.usuario || '@miglobo.test', extensions.crypt('demo1234', extensions.gen_salt('bf')), now(),
      '{"provider":"email","providers":["email"]}',
      jsonb_build_object('nombre', u.nombre, 'carrera', u.carrera), now(), now(),
      '', '', '', ''
    );
  end loop;

  insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  select gen_random_uuid(), id, id::text, jsonb_build_object('sub', id::text, 'email', email, 'email_verified', true),
         'email', now(), now(), now()
  from auth.users where email like '%@miglobo.test';

  select id into v_alumno from auth.users where email = 'alumno@miglobo.test';

  -- ─── Tiendas y productos ──────────────────────────────────────────
  -- en_campus_hasta en el futuro = salen "En el campus ahora".

  insert into public.tiendas (owner_id, nombre, descripcion, categoria, whatsapp, instagram, pagos,
                              punto_habitual, horario, punto_actual, nota_ubicacion, en_campus_hasta)
  select id, 'Brownies de la Abuela', 'Brownies, galletas y pays hechos en casa cada mañana. Pedidos por encargo para cumpleaños.',
         'postres', v_whatsapp, null, '{efectivo,transferencia}',
         'cid', 'Lun a Vie de 10 a 2', 'cid', 'En las mesas de afuera del CID, mochila rosa', now() + interval '3 hours'
  from auth.users where email = 'brownies@miglobo.test'
  returning id into v_tienda;
  insert into public.productos (tienda_id, nombre, descripcion, precio, categoria, stock) values
    (v_tienda, 'Brownie con nuez', 'Brownie de chocolate amargo con nuez. Bien húmedo.', 25, 'postres', 12),
    (v_tienda, 'Galletas de chispas (3 pzas)', 'Galletas grandes con chispas de chocolate.', 30, 'postres', 8),
    (v_tienda, 'Rebanada de pay de limón', null, 35, 'postres', 3),
    (v_tienda, 'Pastel por encargo', 'Pastel de chocolate para 10 personas. Pídelo con 2 días de anticipación.', 350, 'postres', null);
  select id into v_brownie from public.productos where tienda_id = v_tienda and nombre = 'Brownie con nuez';

  insert into public.tiendas (owner_id, nombre, descripcion, categoria, whatsapp, pagos,
                              punto_habitual, horario, punto_actual, nota_ubicacion, en_campus_hasta)
  select id, 'Chilaquiles Express', 'Desayunos para aguantar el día. Aparta antes de las 10 y te los tengo listos.',
         'comida', v_whatsapp, '{efectivo,transferencia}',
         'comedor-s2', 'Lun a Vie de 8 a 12', 'comedor-s2', 'Hielera azul junto a la entrada', now() + interval '2 hours'
  from auth.users where email = 'chilaquiles@miglobo.test'
  returning id into v_tienda;
  insert into public.productos (tienda_id, nombre, descripcion, precio, categoria, stock, disponible) values
    (v_tienda, 'Chilaquiles rojos con pollo', 'Con crema, queso y cebolla.', 55, 'comida', 10, true),
    (v_tienda, 'Chilaquiles verdes con huevo', null, 50, 'comida', 6, true),
    (v_tienda, 'Torta de chilaquil', 'La clásica, con milanesa.', 45, 'comida', 0, false),
    (v_tienda, 'Sándwich de jamón y queso', null, 35, 'comida', null, true);

  insert into public.tiendas (owner_id, nombre, descripcion, categoria, whatsapp, instagram, pagos,
                              punto_habitual, horario, punto_actual, en_campus_hasta)
  select id, 'Frappés Beta', 'Frappés, aguas y tés bien fríos para el calor de Guadalajara.',
         'bebidas', v_whatsapp, null, '{efectivo,transferencia,tarjeta}',
         'beta', 'Mar y Jue de 11 a 4', 'beta', now() + interval '4 hours'
  from auth.users where email = 'frappes@miglobo.test'
  returning id into v_tienda;
  insert into public.productos (tienda_id, nombre, descripcion, precio, categoria, stock) values
    (v_tienda, 'Frappé de café', 'Con leche entera o deslactosada.', 40, 'bebidas', null),
    (v_tienda, 'Frappé de Oreo', null, 45, 'bebidas', null),
    (v_tienda, 'Agua de horchata 1 L', null, 25, 'bebidas', 6),
    (v_tienda, 'Té chai helado', null, 35, 'bebidas', null);

  insert into public.tiendas (owner_id, nombre, descripcion, categoria, whatsapp, pagos,
                              punto_habitual, horario, punto_actual, nota_ubicacion, en_campus_hasta)
  select id, 'Asesorías Ingenio', 'Asesorías de Cálculo, Álgebra Lineal y Física. Grupos de hasta 4. También vendo formularios impresos.',
         'servicios', v_whatsapp, '{efectivo,transferencia}',
         'alfa', 'Lun, Mié y Vie de 1 a 5', 'alfa', 'Salón de estudio del primer piso', now() + interval '90 minutes'
  from auth.users where email = 'asesorias@miglobo.test'
  returning id into v_tienda;
  insert into public.productos (tienda_id, nombre, descripcion, precio, categoria, stock) values
    (v_tienda, 'Asesoría de Cálculo (1 hora)', 'Diferencial o integral. Llevas tus dudas o tu examen de práctica.', 80, 'servicios', null),
    (v_tienda, 'Asesoría de Física (1 hora)', null, 80, 'servicios', null),
    (v_tienda, 'Formulario de Cálculo impreso', 'Doble cara, enmicado.', 15, 'papeleria', 20);

  insert into public.tiendas (owner_id, nombre, descripcion, categoria, whatsapp, instagram, pagos,
                              punto_habitual, horario)
  select id, 'Electrónica para tu Proyecto', 'Componentes para tus prácticas sin ir hasta el centro.',
         'tecnologia', v_whatsapp, null, '{efectivo,transferencia}',
         'modulo-t', 'Lun a Jue de 12 a 3'
  from auth.users where email = 'electronica@miglobo.test'
  returning id into v_tienda;
  insert into public.productos (tienda_id, nombre, descripcion, precio, categoria, stock) values
    (v_tienda, 'Arduino Nano (compatible)', 'Con cable USB incluido.', 120, 'tecnologia', 5),
    (v_tienda, 'Kit de resistencias (300 pzas)', null, 45, 'tecnologia', 10),
    (v_tienda, 'Protoboard 830 puntos', null, 55, 'tecnologia', 4),
    (v_tienda, 'Cable USB-C 1 m', null, 60, 'tecnologia', 7);

  insert into public.tiendas (owner_id, nombre, descripcion, categoria, whatsapp, instagram, pagos,
                              punto_habitual, horario)
  select id, 'Hilos y Pines', 'Pulseras tejidas, pines y llaveros hechos a mano. Hago diseños personalizados.',
         'accesorios', v_whatsapp, null, '{efectivo,transferencia}',
         'jardin-matematicas', 'Mar y Jue de 12 a 2'
  from auth.users where email = 'pines@miglobo.test'
  returning id into v_tienda;
  insert into public.productos (tienda_id, nombre, descripcion, precio, categoria, stock) values
    (v_tienda, 'Pulsera tejida', 'Escoge tus colores.', 40, 'accesorios', 15),
    (v_tienda, 'Pin de CUCEI', null, 25, 'accesorios', 20),
    (v_tienda, 'Llavero de resina con flores', null, 50, 'accesorios', 6);

  insert into public.tiendas (owner_id, nombre, descripcion, categoria, whatsapp, instagram, pagos,
                              punto_habitual, horario)
  select id, 'Segunda Vuelta', 'Ropa de paca seleccionada. Piezas únicas, se van rápido.',
         'ropa', v_whatsapp, null, '{efectivo,transferencia}',
         'letras', 'Viernes de 11 a 3'
  from auth.users where email = 'paca@miglobo.test'
  returning id into v_tienda;
  insert into public.productos (tienda_id, nombre, descripcion, precio, categoria, stock) values
    (v_tienda, 'Sudadera vintage', 'Talla M. Muy buen estado.', 180, 'ropa', 1),
    (v_tienda, 'Playera de banda', 'Talla G.', 120, 'ropa', 2),
    (v_tienda, 'Chamarra de mezclilla', 'Talla CH.', 250, 'ropa', 1);

  -- ─── Un apartado para que la demo no empiece vacía ────────────────
  insert into public.apartados (producto_id, tienda_id, comprador_id, cantidad, nota)
  select v_brownie, tienda_id, v_alumno, 2, 'Paso a las 12 por ellos'
  from public.productos where id = v_brownie;
  update public.productos set stock = stock - 2 where id = v_brownie;
end;
$$;

-- ─── Fotos de los productos demo ──────────────────────────────────────
-- Fotos gratuitas de Unsplash (licencia Unsplash: uso libre, sin atribución obligatoria).
-- Se muestran desde su CDN, recortadas en cuadrado a 800 px.
update public.productos p
set foto_url = 'https://images.unsplash.com/' || f.foto || '?w=800&h=800&fit=crop&q=80&auto=format'
from (values
  ('Brownie con nuez', 'photo-1613043752483-560f9cdb034a'),
  ('Galletas de chispas (3 pzas)', 'photo-1634188023615-7e08901193b6'),
  ('Rebanada de pay de limón', 'photo-1543508185-225c92847541'),
  ('Pastel por encargo', 'photo-1588195538326-c5b1e9f80a1b'),
  ('Chilaquiles rojos con pollo', 'photo-1633372363856-f2fe2669a26e'),
  ('Chilaquiles verdes con huevo', 'photo-1780283210587-29e03acf30d9'),
  ('Torta de chilaquil', 'photo-1642694325494-9b3c23b80cc3'),
  ('Sándwich de jamón y queso', 'photo-1746333372832-58df1cda4960'),
  ('Frappé de café', 'photo-1530373239216-42518e6b4063'),
  ('Frappé de Oreo', 'photo-1619158401201-8fa932695178'),
  ('Agua de horchata 1 L', 'photo-1596151163116-98a5033814c2'),
  ('Té chai helado', 'photo-1641659736749-8bbae305e475'),
  ('Arduino Nano (compatible)', 'photo-1593059126588-42d0198f6e0e'),
  ('Kit de resistencias (300 pzas)', 'photo-1705349428245-4d1f58c897ed'),
  ('Protoboard 830 puntos', 'photo-1634454023167-59d99c0921a5'),
  ('Cable USB-C 1 m', 'photo-1711056823627-64e9089d4a82'),
  ('Pulsera tejida', 'photo-1766560360667-f96c665c63ed'),
  ('Pin de CUCEI', 'photo-1741916541139-244d7c3a44d8'),
  ('Llavero de resina con flores', 'photo-1725826474457-d4dc3d6d8abf'),
  ('Asesoría de Cálculo (1 hora)', 'photo-1676302447092-14a103558511'),
  ('Asesoría de Física (1 hora)', 'photo-1596495577886-d920f1fb7238'),
  ('Formulario de Cálculo impreso', 'photo-1509228468518-180dd4864904'),
  ('Sudadera vintage', 'photo-1781935673753-c2b245af6614'),
  ('Playera de banda', 'photo-1786418288602-6d3b5530ed3e'),
  ('Chamarra de mezclilla', 'photo-1543076447-215ad9ba6923')
) as f(nombre, foto)
where p.nombre = f.nombre
  and p.tienda_id in (
    select t.id from public.tiendas t
    join auth.users u on u.id = t.owner_id
    where u.email like '%@miglobo.test'
  );
