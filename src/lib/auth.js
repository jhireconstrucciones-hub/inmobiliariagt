// Login del panel sin Supabase: usuario y contraseña en variables de entorno
// de Netlify (ADMIN_EMAIL / ADMIN_PASSWORD) + cookie firmada (ADMIN_SECRET).
import { createHmac, timingSafeEqual } from 'node:crypto';

const COOKIE = 'admin_sesion';
const DURACION_SEG = 60 * 60 * 24 * 30; // 30 días

const env = (k) => process.env[k] ?? import.meta.env[k];
const secreto = () => {
  const s = env('ADMIN_SECRET');
  if (!s || s.length < 16) throw new Error('Falta ADMIN_SECRET (mínimo 16 caracteres) en las variables de entorno.');
  return s;
};

const firmar = (payload) => createHmac('sha256', secreto()).update(payload).digest('base64url');

const iguales = (a, b) => {
  const A = Buffer.from(String(a));
  const B = Buffer.from(String(b));
  return A.length === B.length && timingSafeEqual(A, B);
};

export function credencialesValidas(email, password) {
  const e = env('ADMIN_EMAIL') || '';
  const p = env('ADMIN_PASSWORD') || '';
  if (!e || !p) return false;
  const okEmail = iguales(String(email).trim().toLowerCase(), e.trim().toLowerCase());
  const okPass = iguales(password, p);
  return okEmail && okPass;
}

export function iniciarSesion(cookies) {
  const expira = Math.floor(Date.now() / 1000) + DURACION_SEG;
  const payload = String(expira);
  cookies.set(COOKIE, `${payload}.${firmar(payload)}`, {
    path: '/', httpOnly: true, secure: true, sameSite: 'strict', maxAge: DURACION_SEG,
  });
}

export function cerrarSesion(cookies) {
  cookies.delete(COOKIE, { path: '/' });
}

export function estaLogueado(cookies) {
  try {
    const valor = cookies.get(COOKIE)?.value;
    if (!valor) return false;
    const [payload, firma] = valor.split('.');
    if (!payload || !firma || !iguales(firma, firmar(payload))) return false;
    return Number(payload) > Date.now() / 1000;
  } catch {
    return false;
  }
}

export const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
