// Índice de las páginas de contenido (colecciones `paginas` y `guias`), con su URL.
// Lo usan el footer, "Páginas relacionadas", el sitemap y llms.txt, así una página nueva aparece en todos lados.
import { getCollection } from 'astro:content';

export interface Ruta {
  href: string;
  etiqueta: string;
  title: string;
  description: string;
  grupo: 'servicio' | 'local' | 'marca' | 'guia';
  orden: number;
  actualizado?: Date;
}

export const rutaPagina = (id: string) => `/${id}/`;
export const rutaGuia = (id: string) => `/guias/${id}/`;

export async function getRutas(): Promise<Ruta[]> {
  const [paginas, guias] = await Promise.all([getCollection('paginas'), getCollection('guias')]);
  const rutas: Ruta[] = [
    ...paginas.map(({ id, data }) => ({
      href: rutaPagina(id),
      etiqueta: data.etiqueta,
      title: data.title,
      description: data.description,
      grupo: data.tipo,
      orden: data.orden
    })),
    ...guias.map(({ id, data }) => ({
      href: rutaGuia(id),
      etiqueta: data.etiqueta,
      title: data.title,
      description: data.description,
      grupo: 'guia' as const,
      orden: data.orden,
      actualizado: data.actualizado ?? data.publicado
    }))
  ];
  return rutas.sort((a, b) => a.orden - b.orden);
}
