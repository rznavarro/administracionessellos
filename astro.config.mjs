import { existsSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

// En producción /api/* son funciones de Vercel (carpeta api/). En `npm run dev` este middleware ejecuta
// esos mismos archivos, guardando en memoria (se borra al reiniciar). La clave local del panel es la de .env.local
// (no se sube al repositorio) o, si no existe, "demo".
// Solo corre en dev: no afecta al build ni a `npm run preview`.
const apiDev = {
  name: 'api-dev',
  apply: 'serve',
  configureServer(server) {
    process.env.LEADS_MEMORY = '1';
    if (existsSync('.env.local')) process.loadEnvFile('.env.local');
    process.env.ADMIN_PASSWORD ||= 'demo';
    server.middlewares.use('/api', async (req, res, next) => {
      const name = req.url.split('?')[0].replace(/^\/|\/$/g, '');
      if (!['contacto', 'leads'].includes(name)) return next();
      try {
        const handlers = await server.ssrLoadModule(`/api/${name}.js`);
        const handler = handlers[req.method];
        if (!handler) {
          res.statusCode = 405;
          return res.end();
        }
        const chunks = [];
        for await (const chunk of req) chunks.push(chunk);
        const response = await handler(
          new Request(`http://localhost/api/${name}`, {
            method: req.method,
            headers: req.headers,
            body: chunks.length ? Buffer.concat(chunks) : undefined
          })
        );
        res.writeHead(response.status, Object.fromEntries(response.headers));
        res.end(await response.text());
      } catch (error) {
        next(error);
      }
    });
  }
};

export default defineConfig({
  // Dominio de producción: lo usan el sitemap, el canonical y las URL absolutas de los archivos generados
  site: 'https://www.adminor.cl',
  integrations: [react()],
  build: { format: 'directory' },
  vite: { plugins: [tailwindcss(), apiDev] }
});
