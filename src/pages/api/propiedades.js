export const prerender = false;
import { estaLogueado, json } from '../../lib/auth.js';
import { listarPropiedades, crearPropiedad, actualizarPropiedad, eliminarPropiedad } from '../../lib/db.js';

const OPERACIONES = ['Venta', 'Alquiler', 'Alquiler Temporal'];
const TIPOS = ['Casa', 'Departamento', 'Terreno', 'Local', 'Campo', 'Cochera'];
const texto = (v, max = 5000) => (v == null ? '' : String(v)).slice(0, max);
const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);
const url = (v) => {
  const s = texto(v, 2000).trim();
  return /^https:\/\//i.test(s) ? s : null;
};

// Solo se aceptan campos conocidos (nada de datos sueltos).
function limpiar(d = {}) {
  const galeria = Array.isArray(d.galeria) ? d.galeria.map(url).filter(Boolean).slice(0, 40) : null;
  return {
    titulo: texto(d.titulo, 200).trim(),
    operacion: OPERACIONES.includes(d.operacion) ? d.operacion : 'Venta',
    tipo_propiedad: TIPOS.includes(d.tipo_propiedad) ? d.tipo_propiedad : 'Casa',
    precio: num(d.precio),
    moneda: d.moneda === 'ARS' ? 'ARS' : 'USD',
    ambientes: num(d.ambientes),
    banios: num(d.banios),
    metros_cuadrados: num(d.metros_cuadrados),
    descripcion: texto(d.descripcion),
    imagen_principal: url(d.imagen_principal),
    galeria: galeria && galeria.length ? galeria : null,
    mapa_url: url(d.mapa_url),
    video_url: url(d.video_url),
    activa: d.activa !== false,
    destacada: !!d.destacada,
  };
}

export async function GET({ cookies }) {
  if (!estaLogueado(cookies)) return json({ error: 'No autorizado' }, 401);
  return json(await listarPropiedades({ soloActivas: false }));
}

// POST {datos} crea · POST {id, datos} actualiza
export async function POST({ request, cookies }) {
  if (!estaLogueado(cookies)) return json({ error: 'No autorizado' }, 401);
  const body = await request.json().catch(() => null);
  if (!body?.datos) return json({ error: 'Datos inválidos' }, 400);
  const datos = limpiar(body.datos);
  if (!datos.titulo) return json({ error: 'Falta el título' }, 400);
  try {
    const prop = body.id ? await actualizarPropiedad(String(body.id), datos) : await crearPropiedad(datos);
    return json(prop);
  } catch (e) {
    return json({ error: e.message }, 400);
  }
}

export async function DELETE({ request, cookies }) {
  if (!estaLogueado(cookies)) return json({ error: 'No autorizado' }, 401);
  const { id } = await request.json().catch(() => ({}));
  if (!id) return json({ error: 'Falta id' }, 400);
  await eliminarPropiedad(String(id));
  return json({ ok: true });
}
