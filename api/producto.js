// Sirve /producto/:slug con el título, la descripción, la foto y los datos
// estructurados de la prenda ya escritos en el HTML. Los buscadores y las vistas
// previas de WhatsApp o Instagram no ejecutan JavaScript, así que sin esto verían
// la misma página genérica para todas las prendas.
import { currentPrice } from '../src/lib/format.js';
import { breadcrumbJsonLd, injectHead, pageSeo, productDescription, productJsonLd } from '../src/lib/seo.js';
import { findProduct, withSlugs } from '../src/lib/slug.js';
import { imageUrl, listProducts, readIndexHtml, siteUrl } from './_shared.js';

function send(res, status, html, cache) {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', cache);
  res.status(status).send(html);
}

export default async function handler(req, res) {
  const slug = String(req.query.slug ?? '');
  let html;
  try {
    html = await readIndexHtml(req);
  } catch (cause) {
    console.error('producto: sin index.html', cause);
    res.status(500).send('Error temporal. Intenta de nuevo.');
    return;
  }

  const base = siteUrl();
  let product = null;
  try {
    // El slug sale del nombre, así que hace falta el catálogo para resolverlo.
    product = findProduct(withSlugs(await listProducts()), slug) ?? null;
  } catch (cause) {
    // Si Supabase falla se entrega la página normal; el navegador la completa.
    console.error('producto: sin datos', cause);
    send(res, 200, html, 'no-store');
    return;
  }

  if (!product) {
    const seo = pageSeo({
      siteUrl: base,
      path: `/producto/${encodeURIComponent(slug)}`,
      title: 'Prenda no disponible | Chilling',
      description: 'Esta prenda ya no está en el catálogo de Chilling.',
      noindex: true,
    });
    send(res, 404, injectHead(html, seo), 'public, s-maxage=60, stale-while-revalidate=300');
    return;
  }

  // Enlace antiguo con el id: redirección permanente a la dirección con el nombre.
  if (product.slug !== slug) {
    res.setHeader('Cache-Control', 'public, s-maxage=300');
    res.setHeader('Location', `/producto/${product.slug}`);
    res.status(301).end();
    return;
  }

  const seo = pageSeo({
    siteUrl: base,
    path: `/producto/${product.slug}`,
    title: `${product.name} | Chilling Valledupar`,
    description: productDescription(product),
    image: product.images[0] ? imageUrl(product.images[0]) : undefined,
    imageAlt: product.name,
    type: 'product',
    price: currentPrice(product),
    jsonLd: [productJsonLd(product, base, imageUrl), breadcrumbJsonLd(product, base)],
  });
  send(res, 200, injectHead(html, seo), 'public, s-maxage=300, stale-while-revalidate=86400');
}
