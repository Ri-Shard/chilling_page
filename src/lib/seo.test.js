import { describe, expect, it } from 'vitest';
import {
  buildSitemap,
  cleanSiteUrl,
  injectHead,
  pageSeo,
  productDescription,
  productJsonLd,
  safeJson,
  truncate,
  UUID,
} from './seo.js';

const SITE = 'https://tienda.test';
const product = {
  id: '002e0afb-8424-454c-a731-2317b9506810',
  name: 'Body "Strapless" <b>',
  description: 'tela polilicra doble',
  price: 35000,
  category: 'Body',
  sizes: ['Única'],
  colors: ['negro', 'olive beige'],
  images: ['a.jpg', 'b.jpg'],
  available: true,
};
const imageUrl = (path) => `${SITE}/img/${path}`;

const HTML = `<!doctype html><html><head>
  <meta charset="UTF-8" />
  <title>Viejo</title>
  <meta name="description" content="viejo" />
  <meta property="og:title" content="viejo" />
  <link rel="canonical" href="https://otro.test/" />
  <script type="application/ld+json" id="seo-jsonld">{"viejo":true}</script>
</head><body></body></html>`;

describe('seo', () => {
  it('limpia la dirección del sitio', () => {
    expect(cleanSiteUrl(' https://a.test/// ')).toBe('https://a.test');
    expect(cleanSiteUrl('')).toBe('https://chilling-page.vercel.app');
  });

  it('acorta sin cortar palabras', () => {
    expect(truncate('uno dos tres cuatro', 12)).toBe('uno dos…');
    expect(truncate('corto', 12)).toBe('corto');
  });

  it('describe la prenda con precio, talla y colores en menos de 160 caracteres', () => {
    const text = productDescription(product);
    expect(text).toContain('$35.000 COP');
    expect(text).toContain('Talla Única');
    expect(text).toContain('olive beige');
    expect(text.length).toBeLessThanOrEqual(158);
  });

  it('marca la disponibilidad en los datos estructurados', () => {
    const offers = (item) => productJsonLd(item, SITE, imageUrl).offers;
    expect(offers(product).availability).toBe('https://schema.org/InStock');
    expect(offers({ ...product, available: false }).availability).toBe('https://schema.org/OutOfStock');
    expect(offers(product)).toMatchObject({ priceCurrency: 'COP', price: 35000 });
    expect(productJsonLd({ ...product, images: [] }, SITE, imageUrl).image).toBeUndefined();
  });

  it('reemplaza las etiquetas viejas y escapa el contenido', () => {
    const seo = pageSeo({
      siteUrl: SITE,
      path: `/producto/${product.id}`,
      title: `${product.name} | Chilling`,
      description: productDescription(product),
      jsonLd: [productJsonLd(product, SITE, imageUrl)],
    });
    const html = injectHead(HTML, seo);
    expect(html.match(/<title>/g)).toHaveLength(1);
    expect(html.match(/rel="canonical"/g)).toHaveLength(1);
    expect(html.match(/application\/ld\+json/g)).toHaveLength(1);
    expect(html).toContain(`href="${SITE}/producto/${product.id}"`);
    expect(html).not.toContain('viejo');
    expect(html).toContain('<meta charset="UTF-8" />');
    expect(html).toContain('Body &quot;Strapless&quot; &lt;b&gt;');
    expect(html).not.toContain('<b>');
  });

  it('pone noindex cuando se pide', () => {
    const html = injectHead(HTML, pageSeo({ siteUrl: SITE, title: 'x', description: 'y', noindex: true }));
    expect(html).toContain('content="noindex, nofollow"');
  });

  it('safeJson no deja cerrar la etiqueta <script>', () => {
    expect(safeJson({ a: '</script><script>alert(1)' })).not.toContain('<');
  });

  it('genera un sitemap con portada, prendas y fotos', () => {
    const xml = buildSitemap(SITE, [product], imageUrl);
    expect(xml).toContain(`<loc>${SITE}/</loc>`);
    expect(xml).toContain(`<loc>${SITE}/producto/${product.id}</loc>`);
    expect(xml).toContain(`<image:loc>${SITE}/img/a.jpg</image:loc>`);
    expect(xml).not.toContain('lastmod');
  });

  it('solo acepta identificadores UUID', () => {
    expect(UUID.test(product.id)).toBe(true);
    expect(UUID.test("1' or '1'='1")).toBe(false);
  });
});
