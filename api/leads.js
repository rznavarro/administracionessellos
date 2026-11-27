// GET /api/leads: lista de personas inscritas. Exige la clave (variable de entorno ADMIN_PASSWORD).
import { createHash, timingSafeEqual } from 'node:crypto';
import { clientIp, json } from '../server/http.js';
import { hit, listLeads } from '../server/store.js';

const digest = value => createHash('sha256').update(value).digest();

export async function GET(request) {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return json({ ok: false, error: 'config' }, 500);

  // La clave viaja codificada porque las cabeceras no admiten todos los caracteres
  const header = request.headers.get('authorization') || '';
  let given = '';
  try {
    given = decodeURIComponent(header.replace(/^Bearer /, ''));
  } catch {
    return json({ ok: false, error: 'clave' }, 401);
  }

  try {
    const attempts = `intentos:${clientIp(request)}`;
    // Solo cuentan los intentos fallidos: máximo 10 por IP cada 15 minutos, contra la adivinación de la clave
    const valid = timingSafeEqual(digest(given), digest(password));
    if ((await hit(attempts, 900, valid ? 0 : 1)) > 10) return json({ ok: false, error: 'limite' }, 429);
    if (!valid) return json({ ok: false, error: 'clave' }, 401);
    return json({ ok: true, leads: await listLeads() });
  } catch (error) {
    console.error(error);
    return json({ ok: false, error: 'config' }, 500);
  }
}
