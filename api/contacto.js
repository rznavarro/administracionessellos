// POST /api/contacto: guarda los datos del formulario.
import { clientIp, json } from '../server/http.js';
import { hit, saveLead } from '../server/store.js';

const clean = (value, max) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false }, 400);
  }
  // Honeypot: las personas lo dejan vacío. A los bots se les responde ok sin guardar
  if (body?.web) return json({ ok: true });

  const nombre = clean(body?.nombre, 120);
  const telefono = clean(body?.telefono, 30);
  const correo = clean(body?.correo, 120);
  if (!nombre || telefono.replace(/\D/g, '').length < 8 || !/^\S+@\S+$/.test(correo)) {
    return json({ ok: false }, 400);
  }

  try {
    if ((await hit(`envios:${clientIp(request)}`, 600)) > 10) return json({ ok: false }, 429);
    await saveLead({ id: crypto.randomUUID(), fecha: new Date().toISOString(), nombre, telefono, correo });
  } catch (error) {
    console.error(error);
    return json({ ok: false }, 500);
  }
  return json({ ok: true });
}
