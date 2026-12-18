// Páginas de contenido para SEO. Cada archivo .md de src/content/paginas y src/content/guias es una página:
// el nombre del archivo es la URL (ej. nosotros.md → /nosotros/, guias/x.md → /guias/x/).
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const comun = {
  // <title> de la página (idealmente menos de 60 caracteres, con la búsqueda objetivo al inicio)
  title: z.string(),
  // Meta description (120 a 160 caracteres)
  description: z.string(),
  h1: z.string(),
  // Texto corto sobre el H1
  tag: z.string(),
  // Bajada bajo el H1
  intro: z.string(),
  // Texto del enlace en el footer y en "Páginas relacionadas"
  etiqueta: z.string(),
  // Foto de src/assets/imagenes (nombre sin extensión) y su texto alternativo
  imagen: z.string(),
  imagenAlt: z.string(),
  orden: z.number().default(99),
  faq: z.array(z.object({ q: z.string(), a: z.string() })).default([]),
  // Rutas internas relacionadas, ej. ['/administracion-de-condominios/', '/guias/cambiar-administrador-de-edificio/']
  relacionadas: z.array(z.string()).default([])
};

const paginas = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/paginas' }),
  schema: z.object({
    ...comun,
    tipo: z.enum(['servicio', 'local', 'marca']),
    // Ciudad que atiende la página local (para el JSON-LD de Service)
    ciudad: z.string().optional()
  })
});

const guias = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/guias' }),
  schema: z.object({
    ...comun,
    publicado: z.coerce.date(),
    actualizado: z.coerce.date().optional()
  })
});

export const collections = { paginas, guias };
