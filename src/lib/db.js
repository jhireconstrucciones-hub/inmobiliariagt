// Base de datos sin Supabase: Netlify Blobs (incluido gratis en Netlify).
// Lo que se guarda desde /admin aparece en la web al instante, SIN deploy
// (los deploys son lo que consume créditos).
import { getStore } from '@netlify/blobs';
import { purgeCache } from '@netlify/cache';

const CLAVE_LISTA = 'lista';
export const TAG_CACHE = 'propiedades';

const storePropiedades = () => getStore({ name: 'propiedades', consistency: 'strong' });
const storeConsultas = () => getStore({ name: 'consultas', consistency: 'strong' });

// ---------------- PROPIEDADES ----------------
export async function listarPropiedades({ soloActivas = true } = {}) {
  const lista = (await storePropiedades().get(CLAVE_LISTA, { type: 'json' })) || [];
  const filtrada = soloActivas ? lista.filter((p) => p.activa !== false) : lista;
  return filtrada.sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''));
}

export async function obtenerPropiedad(id) {
  const lista = await listarPropiedades({ soloActivas: true });
  return lista.find((p) => p.id === id) || null;
}

async function guardarLista(lista) {
  await storePropiedades().setJSON(CLAVE_LISTA, lista);
  // Borra la caché del CDN para que el cambio se vea ya mismo.
  try { await purgeCache({ tags: [TAG_CACHE] }); } catch (e) { console.warn('purgeCache:', e.message); }
}

export async function crearPropiedad(datos) {
  const lista = await listarPropiedades({ soloActivas: false });
  const nueva = { ...datos, id: crypto.randomUUID(), created_at: new Date().toISOString() };
  lista.push(nueva);
  await guardarLista(lista);
  return nueva;
}

export async function actualizarPropiedad(id, datos) {
  const lista = await listarPropiedades({ soloActivas: false });
  const i = lista.findIndex((p) => p.id === id);
  if (i === -1) throw new Error('Propiedad no encontrada');
  lista[i] = { ...lista[i], ...datos, id, created_at: lista[i].created_at };
  await guardarLista(lista);
  return lista[i];
}

export async function eliminarPropiedad(id) {
  const lista = await listarPropiedades({ soloActivas: false });
  await guardarLista(lista.filter((p) => p.id !== id));
}

// ---------------- CONSULTAS (formulario de contacto) ----------------
export async function crearConsulta({ nombre, email, mensaje }) {
  const created_at = new Date().toISOString();
  const id = `${created_at}_${crypto.randomUUID().slice(0, 8)}`;
  await storeConsultas().setJSON(id, { id, nombre, email, mensaje, created_at });
}

export async function listarConsultas() {
  const store = storeConsultas();
  const { blobs } = await store.list();
  const items = await Promise.all(blobs.map((b) => store.get(b.key, { type: 'json' })));
  return items.filter(Boolean).sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export async function eliminarConsulta(id) {
  await storeConsultas().delete(id);
}

// Cabeceras de caché para las páginas públicas: el CDN guarda la página hasta
// que el admin guarde algo (purgeCache por tag), así casi no se ejecutan funciones.
export function cachearPagina(Astro) {
  Astro.response.headers.set('Cache-Control', 'public, max-age=0, must-revalidate');
  Astro.response.headers.set('Netlify-CDN-Cache-Control', 'public, durable, s-maxage=604800, stale-while-revalidate=86400');
  Astro.response.headers.set('Netlify-Cache-Tag', TAG_CACHE);
}
