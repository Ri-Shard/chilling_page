import { buildSitemap } from '../src/lib/seo.js';
import { withSlugs } from '../src/lib/slug.js';
import { imageUrl, listProducts, siteUrl } from './_shared.js';

export default async function handler(req, res) {
  let products = [];
  try {
    products = await listProducts();
  } catch (cause) {
    console.error('sitemap:', cause);
    // Sin catálogo se sirve solo la portada, y no se guarda en caché.
    res.setHeader('Cache-Control', 'no-store');
  }
  if (!res.getHeader('Cache-Control')) {
    res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
  }
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.status(200).send(buildSitemap(siteUrl(), withSlugs(products), imageUrl));
}
