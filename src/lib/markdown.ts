// Versión en texto plano / markdown de la landing, generada desde site.ts para que nunca se desincronice.
// La usan /index.md (respuesta a `Accept: text/markdown`) y /llms.txt.
import { site } from '../data/site';
import { plain } from './rich';

export const origin = new URL(site.seo.canonical).origin;

const contactLines = () => {
  const { contact } = site;
  const lines: string[] = [];
  if (contact.contactName) lines.push(`- Contacto: ${contact.contactName}, ${contact.contactRole}`);
  if (contact.phoneDisplay) lines.push(`- Teléfono oficina: ${contact.phoneDisplay}`);
  if (contact.whatsappDisplay) lines.push(`- WhatsApp: ${contact.whatsappDisplay}`);
  for (const office of contact.offices) lines.push(`- Oficina ${office.city}: ${office.email}`);
  if (!contact.offices.length && contact.email) lines.push(`- Correo: ${contact.email}`);
  for (const social of site.socials) lines.push(`- ${social.label}: ${social.href}`);
  return lines;
};

export function landingMarkdown(): string {
  const { brand, hero, beneficios, modelo, cubrimos, faq, form, seo } = site;
  return [
    `# ${seo.title}`,
    '',
    `> ${seo.description}`,
    '',
    `${brand.name}: ${hero.titleLead} ${hero.titleAccent}. ${hero.subtitle}`,
    '',
    `## ${beneficios.title}`,
    '',
    ...beneficios.items.map(item => `- **${item.title}**: ${plain(item.text)}`),
    '',
    `## ${modelo.title}`,
    '',
    ...modelo.steps.map((step, index) => `${index + 1}. **${step.title}**: ${step.text}`),
    '',
    `## ${cubrimos.title}`,
    '',
    ...cubrimos.items.map(item => `- ${item.label}`),
    '',
    `## ${faq.title}`,
    '',
    ...faq.items.flatMap(item => [`### ${item.q}`, '', plain(item.a), '']),
    `## ${form.title}`,
    '',
    `Completa el formulario en ${seo.canonical} (nombre, teléfono y correo) y te contactamos.`,
    '',
    '## Contacto',
    '',
    ...contactLines(),
    ''
  ].join('\n');
}

export function llmsTxt(rutas: { href: string; etiqueta: string; description: string; grupo: string }[] = []): string {
  const { brand, seo } = site;
  const linea = (ruta: (typeof rutas)[number]) => `- [${ruta.etiqueta}](${new URL(ruta.href, seo.canonical).href}): ${ruta.description}`;
  const servicios = rutas.filter(ruta => ruta.grupo !== 'guia').map(linea);
  const guias = rutas.filter(ruta => ruta.grupo === 'guia').map(linea);
  return [
    `# ${brand.name}`,
    '',
    `> ${seo.description}`,
    '',
    `${brand.name} (${brand.tagline}) administra edificios y condominios de casas en Chile conforme a la Ley 21.442.`,
    '',
    '## Páginas',
    '',
    `- [Inicio](${seo.canonical}): servicios, cómo funciona, preguntas frecuentes y formulario para pedir una propuesta`,
    `- [Inicio en markdown](${origin}/index.md): el mismo contenido en texto plano`,
    ...servicios,
    '',
    ...(guias.length ? ['## Guías', '', ...guias, ''] : []),
    '## Contacto',
    '',
    ...contactLines(),
    ''
  ].join('\n');
}
