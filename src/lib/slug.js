// Direcciones legibles para las prendas: /producto/body-ana en vez del id.
// Puro: lo usan el navegador y las funciones de Vercel.

export const slugify = (text) =>
  String(text)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'prenda';

/**
 * Añade `slug` a cada prenda sin cambiar el orden. Con nombres repetidos, la más
 * antigua se queda el nombre limpio y las siguientes llevan -2, -3…
 */
export function withSlugs(products) {
  const used = new Set();
  const slugs = new Map();
  const oldestFirst = [...products].sort(
    (a, b) => String(a.created_at).localeCompare(String(b.created_at)) || String(a.id).localeCompare(String(b.id)),
  );
  for (const product of oldestFirst) {
    const base = slugify(product.name);
    let slug = base;
    for (let n = 2; used.has(slug); n += 1) slug = `${base}-${n}`;
    used.add(slug);
    slugs.set(product.id, slug);
  }
  return products.map((product) => ({ ...product, slug: slugs.get(product.id) }));
}

/** Los enlaces con id, compartidos antes, se siguen reconociendo. */
export const findProduct = (products, param) =>
  products.find((product) => product.slug === param) ?? products.find((product) => product.id === param);
