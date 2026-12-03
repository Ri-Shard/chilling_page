// Utilidades de las funciones de Vercel. El prefijo "_" evita que sea una ruta pública.
import { cleanSiteUrl, imagePublicUrl } from '../src/lib/seo.js';

const FIELDS = 'id,name,description,price,sale_price,category,sizes,colors,images,available,created_at';

export const siteUrl = () => cleanSiteUrl(process.env.SITE_URL || process.env.VITE_SITE_URL);

function supabase() {
  const url = process.env.VITE_SUPABASE_URL;
  const key = process.env.VITE_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error('Faltan las variables de Supabase');
  return { url: url.replace(/\/+$/, ''), key };
}

export const imageUrl = (path) => imagePublicUrl(supabase().url, path);

async function query(search) {
  const { url, key } = supabase();
  const response = await fetch(`${url}/rest/v1/products?${search}`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error(`Supabase respondió ${response.status}`);
  return response.json();
}

export const listProducts = () => query(`select=${FIELDS}&order=created_at.desc`);

export async function getProduct(id) {
  const [product] = await query(`select=${FIELDS}&id=eq.${encodeURIComponent(id)}&limit=1`);
  return product ?? null;
}

/** El index.html compilado, tal como lo sirve este mismo despliegue. */
export async function readIndexHtml(req) {
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  const protocol = host?.startsWith('localhost') ? 'http' : 'https';
  const response = await fetch(`${protocol}://${host}/index.html`, { signal: AbortSignal.timeout(5000) });
  if (!response.ok) throw new Error(`index.html respondió ${response.status}`);
  return response.text();
}
