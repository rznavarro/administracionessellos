// Almacenamiento de las personas que completan el formulario.
// En producción usa Redis (Upstash, desde el Marketplace de Vercel) por su API REST.
// La memoria local solo se usa en `npm run dev` (la activa astro.config.mjs).
const KEY = 'leads';
const MAX_LEADS = 2000;
const memory = { leads: [], counters: new Map() };

async function redis(...command) {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw new Error('Falta conectar la base de datos Redis');
  const response = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(command)
  });
  const json = await response.json();
  if (!response.ok || json.error) throw new Error(`Redis: ${json.error || response.status}`);
  return json.result;
}

const useMemory = () => process.env.LEADS_MEMORY === '1';

export async function saveLead(lead) {
  if (useMemory()) {
    memory.leads.unshift(lead);
    return;
  }
  await redis('LPUSH', KEY, JSON.stringify(lead));
  await redis('LTRIM', KEY, 0, MAX_LEADS - 1);
}

// Del más nuevo al más antiguo
export async function listLeads() {
  if (useMemory()) return memory.leads;
  return (await redis('LRANGE', KEY, 0, MAX_LEADS - 1)).map(item => JSON.parse(item));
}

// Contador con vencimiento, para limitar envíos e intentos de clave. Con `step` 0 solo consulta
export async function hit(key, seconds, step = 1) {
  if (useMemory()) {
    const now = Date.now();
    let entry = memory.counters.get(key);
    if (!entry || entry.until < now) entry = { count: 0, until: now + seconds * 1000 };
    entry.count += step;
    memory.counters.set(key, entry);
    return entry.count;
  }
  const count = await redis('INCRBY', key, step);
  // NX: fija el vencimiento solo si la clave todavía no tiene uno
  await redis('EXPIRE', key, seconds, 'NX');
  return count;
}
