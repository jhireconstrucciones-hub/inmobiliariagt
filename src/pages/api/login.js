export const prerender = false;
import { credencialesValidas, iniciarSesion, cerrarSesion, json } from '../../lib/auth.js';

// POST {email, password} -> inicia sesión.  DELETE -> cierra sesión.
export async function POST({ request, cookies }) {
  const { email = '', password = '' } = await request.json().catch(() => ({}));
  if (!credencialesValidas(email, password)) {
    await new Promise((r) => setTimeout(r, 800)); // frena intentos por fuerza bruta
    return json({ error: 'Correo o contraseña incorrectos.' }, 401);
  }
  iniciarSesion(cookies);
  return json({ ok: true });
}

export async function DELETE({ cookies }) {
  cerrarSesion(cookies);
  return json({ ok: true });
}
