export const prerender = false;
import { estaLogueado, json } from '../../lib/auth.js';
import { crearConsulta, listarConsultas, eliminarConsulta } from '../../lib/db.js';

// Público: cualquiera deja una consulta desde /contacto.
export async function POST({ request }) {
  const b = await request.json().catch(() => ({}));
  if (b.website) return json({ ok: true }); // honeypot anti-spam: los bots lo completan
  const nombre = String(b.nombre || '').trim().slice(0, 120);
  const email = String(b.email || '').trim().slice(0, 200);
  const mensaje = String(b.mensaje || '').trim().slice(0, 3000);
  if (!nombre || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !mensaje) {
    return json({ error: 'Completá nombre, email válido y mensaje.' }, 400);
  }
  await crearConsulta({ nombre, email, mensaje });
  return json({ ok: true });
}

// Solo admin: leer y borrar.
export async function GET({ cookies }) {
  if (!estaLogueado(cookies)) return json({ error: 'No autorizado' }, 401);
  return json(await listarConsultas());
}

export async function DELETE({ request, cookies }) {
  if (!estaLogueado(cookies)) return json({ error: 'No autorizado' }, 401);
  const { id } = await request.json().catch(() => ({}));
  if (!id) return json({ error: 'Falta id' }, 400);
  await eliminarConsulta(String(id));
  return json({ ok: true });
}
