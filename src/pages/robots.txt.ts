import type { APIRoute } from 'astro';
import { origin } from '../lib/markdown';

// Buscadores (Google, Bing) y buscadores de IA: permitidos, porque son los que traen visitas.
// Entrenamiento de modelos: bloqueado. Para permitirlo, quitar el bloque `Disallow: /` de la lista.
const trainingBots = ['GPTBot', 'ClaudeBot', 'Google-Extended', 'CCBot', 'Applebot-Extended'];
const searchBots = ['OAI-SearchBot', 'ChatGPT-User', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot'];

export const GET: APIRoute = () => {
  const body = [
    '# robots.txt de ADMINOR',
    'User-agent: *',
    'Allow: /',
    'Disallow: /panel/',
    'Disallow: /api/',
    // Preferencias de uso del contenido por IA (Content Signals)
    'Content-Signal: ai-train=no, search=yes, ai-input=yes',
    '',
    '# Buscadores de IA: pueden citar y enlazar la web',
    ...searchBots.flatMap(bot => [`User-agent: ${bot}`, 'Allow: /', 'Disallow: /panel/', 'Disallow: /api/', '']),
    '# Entrenamiento de modelos: no permitido',
    ...trainingBots.flatMap(bot => [`User-agent: ${bot}`, 'Disallow: /', '']),
    `Sitemap: ${origin}/sitemap.xml`,
    ''
  ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
