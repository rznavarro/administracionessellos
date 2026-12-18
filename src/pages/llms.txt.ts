import type { APIRoute } from 'astro';
import { llmsTxt } from '../lib/markdown';
import { getRutas } from '../lib/paginas';

export const GET: APIRoute = async () =>
  new Response(llmsTxt(await getRutas()), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
