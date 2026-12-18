import type { APIRoute } from 'astro';
import { landingMarkdown } from '../lib/markdown';

// /index.md: la home en markdown. vercel.json la sirve en `/` cuando la petición trae `Accept: text/markdown`.
export const GET: APIRoute = () =>
  new Response(landingMarkdown(), { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
