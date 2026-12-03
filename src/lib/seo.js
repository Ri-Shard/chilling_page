// SEO compartido entre el navegador y las funciones de Vercel (api/).
// Solo funciones puras: nada aquí puede depender del DOM ni de `import.meta`.
import { currentPrice, formatPrice } from './format.js';

export const SITE_NAME = 'Chilling';
export const DEFAULT_SITE_URL = 'https://chilling-page.vercel.app';
export const INSTAGRAM_URL = 'https://www.instagram.com/chilling_vup/';

export const HOME_TITLE = 'Chilling | Bodys, tops y básicos en Valledupar';
export const HOME_DESCRIPTION =
  'Tienda de ropa Chilling en Valledupar: bodys, tops y básicos con envíos a toda Colombia. Elige tu talla y color, arma tu carrito y pide por WhatsApp.';

export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const cleanSiteUrl = (value) => String(value || DEFAULT_SITE_URL).trim().replace(/\/+$/, '');

export const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

/** JSON seguro dentro de <script>: evita que un texto cierre la etiqueta. */
export const safeJson = (value) =>
  JSON.stringify(value).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');

export function truncate(text, max) {
  const clean = String(text).replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).replace(/\s+\S*$/, '')}…`;
}

export const imagePublicUrl = (supabaseUrl, path) =>
  `${String(supabaseUrl).replace(/\/+$/, '')}/storage/v1/object/public/product-images/${path}`;

export function productDescription(product) {
  const parts = [`${product.name} de Chilling a ${formatPrice(currentPrice(product))} COP.`];
  if (product.description) parts.push(truncate(product.description, 90).replace(/[.…!?]*$/, '.'));
  parts.push(`Talla ${product.sizes.join(', ')}.`);
  if (product.colors.length) parts.push(`Colores: ${product.colors.join(', ')}.`);
  parts.push('Envíos a toda Colombia. Pide por WhatsApp.');
  return truncate(parts.join(' '), 158);
}

export function organizationJsonLd(siteUrl) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${siteUrl}/#website`,
        url: `${siteUrl}/`,
        name: SITE_NAME,
        inLanguage: 'es-CO',
      },
      {
        '@type': 'ClothingStore',
        '@id': `${siteUrl}/#tienda`,
        name: SITE_NAME,
        url: `${siteUrl}/`,
        description: HOME_DESCRIPTION,
        image: `${siteUrl}/og.png`,
        logo: `${siteUrl}/icon-512.png`,
        sameAs: [INSTAGRAM_URL],
        areaServed: { '@type': 'Country', name: 'Colombia' },
        address: { '@type': 'PostalAddress', addressLocality: 'Valledupar', addressRegion: 'Cesar', addressCountry: 'CO' },
      },
    ],
  };
}

/** `imageUrl` convierte la ruta guardada en una URL pública. */
export function productJsonLd(product, siteUrl, imageUrl) {
  const url = `${siteUrl}/producto/${product.id}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${url}#producto`,
    name: product.name,
    description: productDescription(product),
    sku: product.id,
    category: product.category,
    brand: { '@type': 'Brand', name: SITE_NAME },
    ...(product.images.length && { image: product.images.map(imageUrl) }),
    ...(product.colors.length && { color: product.colors.join(', ') }),
    offers: {
      '@type': 'Offer',
      url,
      priceCurrency: 'COP',
      price: currentPrice(product),
      itemCondition: 'https://schema.org/NewCondition',
      availability: product.available ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      seller: { '@type': 'Organization', name: SITE_NAME },
    },
  };
}

export function breadcrumbJsonLd(product, siteUrl) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: `${siteUrl}/` },
      { '@type': 'ListItem', position: 2, name: product.name, item: `${siteUrl}/producto/${product.id}` },
    ],
  };
}

/**
 * Describe la cabecera SEO de una página. La usan igual el navegador (al navegar)
 * y el servidor (para buscadores y vistas previas que no ejecutan JavaScript).
 */
export function pageSeo({ siteUrl, path = '/', title, description, image, imageAlt, type = 'website', noindex = false, jsonLd = [], price }) {
  return {
    title,
    description,
    canonical: `${siteUrl}${path}`,
    image: image || `${siteUrl}/og.png`,
    imageAlt: imageAlt || `${SITE_NAME}: bodys, tops y básicos`,
    type,
    noindex,
    price,
    jsonLd,
  };
}

/** Bloque HTML con todas las etiquetas SEO. */
export function renderHead(seo) {
  const meta = (attr, key, content) => `<meta ${attr}="${key}" content="${escapeHtml(content)}" />`;
  const lines = [
    `<title>${escapeHtml(seo.title)}</title>`,
    meta('name', 'description', seo.description),
    meta('name', 'robots', seo.noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large'),
    `<link rel="canonical" href="${escapeHtml(seo.canonical)}" />`,
    meta('property', 'og:site_name', SITE_NAME),
    meta('property', 'og:locale', 'es_CO'),
    meta('property', 'og:type', seo.type),
    meta('property', 'og:title', seo.title),
    meta('property', 'og:description', seo.description),
    meta('property', 'og:url', seo.canonical),
    meta('property', 'og:image', seo.image),
    meta('property', 'og:image:alt', seo.imageAlt),
    meta('name', 'twitter:card', 'summary_large_image'),
    meta('name', 'twitter:title', seo.title),
    meta('name', 'twitter:description', seo.description),
    meta('name', 'twitter:image', seo.image),
  ];
  if (seo.price) {
    lines.push(meta('property', 'product:price:amount', String(seo.price)), meta('property', 'product:price:currency', 'COP'));
  }
  const graphs = seo.jsonLd.filter(Boolean);
  if (graphs.length) {
    lines.push(`<script type="application/ld+json" id="seo-jsonld">${safeJson(graphs.length === 1 ? graphs[0] : graphs)}</script>`);
  }
  return lines.map((line) => `    ${line}`).join('\n');
}

const MANAGED_TAGS = [
  /<title>[\s\S]*?<\/title>\s*/gi,
  /<meta\s+name="(?:description|robots|twitter:[^"]*)"[^>]*>\s*/gi,
  /<meta\s+property="(?:og|product):[^"]*"[^>]*>\s*/gi,
  /<link\s+rel="canonical"[^>]*>\s*/gi,
  /<script\s+type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>\s*/gi,
];

/** Reemplaza las etiquetas SEO de un index.html por las de `seo`. */
export function injectHead(html, seo) {
  const stripped = MANAGED_TAGS.reduce((result, pattern) => result.replace(pattern, ''), html);
  return stripped.replace('</head>', () => `${renderHead(seo)}\n  </head>`);
}

export function buildSitemap(siteUrl, products, imageUrl) {
  const entries = [
    `  <url>\n    <loc>${escapeHtml(siteUrl)}/</loc>\n    <changefreq>weekly</changefreq>\n    <priority>1.0</priority>\n  </url>`,
    ...products.map((product) => {
      const images = product.images.map((path) => `\n    <image:image><image:loc>${escapeHtml(imageUrl(path))}</image:loc></image:image>`).join('');
      return `  <url>\n    <loc>${escapeHtml(siteUrl)}/producto/${product.id}</loc>\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>${images}\n  </url>`;
    }),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${entries.join('\n')}\n</urlset>\n`;
}
