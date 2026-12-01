import { useEffect } from 'react';
import { DEFAULT_SITE_URL, cleanSiteUrl, pageSeo } from './seo.js';

export const SITE_URL = cleanSiteUrl(import.meta.env.VITE_SITE_URL || DEFAULT_SITE_URL);

/** Crea o actualiza <meta name|property=key> o <link rel=canonical>. */
function upsert(tag, attr, key, value) {
  let element = document.head.querySelector(`${tag}[${attr}="${key}"]`);
  if (!element) {
    element = document.createElement(tag);
    element.setAttribute(attr, key);
    document.head.append(element);
  }
  element.setAttribute(tag === 'link' ? 'href' : 'content', value);
}

/**
 * Mantiene las etiquetas SEO al navegar dentro de la tienda. En el primer acceso
 * el servidor ya las entrega escritas (ver api/producto.js y vite.config.js).
 */
export function useSeo({ path = '/', title, description, image, imageAlt, type, noindex, price, jsonLd }) {
  const json = JSON.stringify(jsonLd ?? []);
  useEffect(() => {
    const seo = pageSeo({ siteUrl: SITE_URL, path, title, description, image, imageAlt, type, noindex, price });
    document.title = seo.title;
    upsert('meta', 'name', 'description', seo.description);
    upsert('meta', 'name', 'robots', seo.noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large');
    upsert('link', 'rel', 'canonical', seo.canonical);
    upsert('meta', 'property', 'og:type', seo.type);
    upsert('meta', 'property', 'og:title', seo.title);
    upsert('meta', 'property', 'og:description', seo.description);
    upsert('meta', 'property', 'og:url', seo.canonical);
    upsert('meta', 'property', 'og:image', seo.image);
    upsert('meta', 'property', 'og:image:alt', seo.imageAlt);
    upsert('meta', 'name', 'twitter:title', seo.title);
    upsert('meta', 'name', 'twitter:description', seo.description);
    upsert('meta', 'name', 'twitter:image', seo.image);

    document.getElementById('seo-jsonld')?.remove();
    const graphs = JSON.parse(json);
    if (graphs.length) {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.id = 'seo-jsonld';
      script.textContent = JSON.stringify(graphs.length === 1 ? graphs[0] : graphs).replace(/</g, '\\u003c');
      document.head.append(script);
    }
  }, [path, title, description, image, imageAlt, type, noindex, price, json]);
}
