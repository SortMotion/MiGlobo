// MiGlobo · RF-53 Edge Function "notificar"
//
// La app la llama justo después de dos cosas:
//   { "tipo": "apartado", "id": "<id del apartado>" }  → avisa al vendedor
//   { "tipo": "campus",   "id": "<id de la tienda>" }  → avisa a quienes siguen la tienda
//
// Revisa quién la llama (JWT de la sesión), que el apartado/tienda sea suyo y que no se
// haya avisado ya. Envía por Expo Push Service: https://exp.host/--/api/v2/push/send
//
// Deploy: npx supabase functions deploy notificar --no-verify-jwt
// (la sesión se valida aquí adentro con auth.getUser, ver más abajo)

import { createClient } from 'npm:@supabase/supabase-js@2';

const EXPO_URL = 'https://exp.host/--/api/v2/push/send';
const VENTANA_APARTADO_MIN = 10; // solo se avisa de apartados recién hechos
const ESPERA_CAMPUS_MIN = 60; // máximo un aviso de "llegó al campus" por hora por tienda

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Supabase inyecta la llave de servidor en la Edge Function. NUNCA va en git ni en la app.
function llaveServidor(): string {
  const json = Deno.env.get('SUPABASE_SECRET_KEYS');
  if (json) {
    try {
      const v = JSON.parse(json)['default'];
      if (v) return v;
    } catch {
      // cae a la llave anterior
    }
  }
  return Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
}

const admin = createClient(Deno.env.get('SUPABASE_URL') ?? '', llaveServidor(), {
  auth: { persistSession: false, autoRefreshToken: false },
});

function responder(cuerpo: unknown, status = 200) {
  return new Response(JSON.stringify(cuerpo), {
    status,
    headers: { ...CORS, 'Content-Type': 'application/json' },
  });
}

const recortar = (t: string, n: number) => (t.length > n ? t.slice(0, n - 1) + '…' : t);

type Aviso = { title: string; body: string; data: Record<string, string> };

// Manda a todos los tokens (en lotes de 100, el máximo de Expo) y borra los que ya no sirven.
async function enviar(tokens: string[], aviso: Aviso): Promise<number> {
  const unicos = [...new Set(tokens)];
  let enviados = 0;
  for (let i = 0; i < unicos.length; i += 100) {
    const lote = unicos.slice(i, i + 100);
    const res = await fetch(EXPO_URL, {
      method: 'POST',
      headers: { accept: 'application/json', 'content-type': 'application/json' },
      body: JSON.stringify(
        lote.map((to) => ({ to, sound: 'default', priority: 'high', channelId: 'default', ...aviso })),
      ),
    });
    if (!res.ok) {
      console.error('Expo push falló', res.status, await res.text());
      continue;
    }
    const { data: tickets } = await res.json();
    const muertos: string[] = [];
    (tickets ?? []).forEach((t: { status: string; details?: { error?: string } }, j: number) => {
      if (t.status === 'ok') enviados++;
      else if (t.details?.error === 'DeviceNotRegistered') muertos.push(lote[j]);
      else console.error('Ticket con error', t);
    });
    if (muertos.length) await admin.from('push_tokens').delete().in('token', muertos);
  }
  return enviados;
}

async function tokensDe(userIds: string[]): Promise<string[]> {
  if (!userIds.length) return [];
  const { data, error } = await admin.from('push_tokens').select('token').in('user_id', userIds);
  if (error) throw error;
  return (data ?? []).map((f: { token: string }) => f.token);
}

// ─── Apartado nuevo → vendedor ────────────────────────────────────────
async function avisarApartado(userId: string, id: string) {
  const { data, error } = await admin
    .from('apartados')
    .select('id, cantidad, created_at, comprador_id, productos(nombre), tiendas(owner_id, nombre), perfiles(nombre)')
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  if (!data) return { status: 404, cuerpo: { error: 'Apartado no encontrado' } };

  const a = data as unknown as {
    id: string;
    cantidad: number;
    created_at: string;
    comprador_id: string;
    productos: { nombre: string } | null;
    tiendas: { owner_id: string; nombre: string } | null;
    perfiles: { nombre: string } | null;
  };
  if (a.comprador_id !== userId) return { status: 403, cuerpo: { error: 'No es tu apartado' } };
  if (!a.tiendas) return { status: 404, cuerpo: { error: 'Tienda no encontrada' } };
  if (Date.now() - new Date(a.created_at).getTime() > VENTANA_APARTADO_MIN * 60_000) {
    return { status: 200, cuerpo: { enviados: 0, motivo: 'apartado viejo' } };
  }

  // Se reclama el aviso de forma atómica: si ya se avisó, no devuelve filas.
  const { data: reclamado, error: eu } = await admin
    .from('apartados')
    .update({ avisado_at: new Date().toISOString() })
    .eq('id', a.id)
    .is('avisado_at', null)
    .select('id');
  if (eu) throw eu;
  if (!reclamado?.length) return { status: 200, cuerpo: { enviados: 0, motivo: 'ya avisado' } };

  const tokens = await tokensDe([a.tiendas.owner_id]);
  const quien = a.perfiles?.nombre ?? 'Alguien';
  const que = a.productos?.nombre ?? 'un producto';
  const enviados = await enviar(tokens, {
    title: 'Nuevo apartado',
    body: recortar(`${quien} apartó ${a.cantidad} × ${que}`, 120),
    data: { tipo: 'apartado', apartado_id: a.id },
  });
  return { status: 200, cuerpo: { enviados } };
}

// ─── Tienda llega al campus → seguidores ──────────────────────────────
async function avisarCampus(userId: string, id: string) {
  const { data: t, error } = await admin
    .from('tiendas')
    .select('id, nombre, owner_id, en_campus_hasta')
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  if (!t) return { status: 404, cuerpo: { error: 'Tienda no encontrada' } };
  if (t.owner_id !== userId) return { status: 403, cuerpo: { error: 'No es tu tienda' } };
  if (!t.en_campus_hasta || new Date(t.en_campus_hasta).getTime() <= Date.now()) {
    return { status: 200, cuerpo: { enviados: 0, motivo: 'sin check-in activo' } };
  }

  const limite = new Date(Date.now() - ESPERA_CAMPUS_MIN * 60_000).toISOString();
  const { data: reclamado, error: eu } = await admin
    .from('tiendas')
    .update({ avisado_campus_at: new Date().toISOString() })
    .eq('id', t.id)
    .or(`avisado_campus_at.is.null,avisado_campus_at.lt.${limite}`)
    .select('id');
  if (eu) throw eu;
  if (!reclamado?.length) return { status: 200, cuerpo: { enviados: 0, motivo: 'ya se avisó hace poco' } };

  const { data: seguidores, error: es } = await admin.from('favoritos').select('user_id').eq('tienda_id', t.id);
  if (es) throw es;
  const ids = (seguidores ?? []).map((f: { user_id: string }) => f.user_id).filter((u: string) => u !== t.owner_id);

  const tokens = await tokensDe(ids);
  const enviados = await enviar(tokens, {
    title: `${recortar(t.nombre, 40)} llegó a CUCEI`,
    body: 'Ya está en el campus. ¡Pásate a verla!',
    data: { tipo: 'campus', tienda_id: t.id },
  });
  return { status: 200, cuerpo: { enviados } };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return responder({ error: 'Usa POST' }, 405);
  try {
    // Quién llama: se valida el JWT de la sesión con Supabase Auth.
    const jwt = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
    const { data: u, error: ea } = await admin.auth.getUser(jwt);
    if (ea || !u.user) return responder({ error: 'Inicia sesión' }, 401);

    const { tipo, id } = await req.json();
    if (typeof id !== 'string') return responder({ error: 'Falta el id' }, 400);

    const r =
      tipo === 'apartado'
        ? await avisarApartado(u.user.id, id)
        : tipo === 'campus'
          ? await avisarCampus(u.user.id, id)
          : null;
    if (!r) return responder({ error: 'tipo debe ser "apartado" o "campus"' }, 400);
    return responder(r.cuerpo, r.status);
  } catch (e) {
    console.error(e);
    return responder({ error: 'Error interno' }, 500);
  }
});
