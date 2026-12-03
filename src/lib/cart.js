import { currentPrice } from './format.js';

// El carrito guarda solo qué se eligió. El precio y la disponibilidad se leen
// siempre del catálogo actual, para no enviar pedidos con datos viejos.

export const MAX_QTY = 20;

export const lineKey = ({ productId, size, color }) => [productId, size, color || ''].join('|');

const clamp = (qty) => Math.min(MAX_QTY, Math.max(1, Math.trunc(qty) || 1));

export function addLine(lines, line) {
  const key = lineKey(line);
  if (!lines.some((item) => lineKey(item) === key)) {
    return [...lines, { ...line, qty: clamp(line.qty) }];
  }
  return lines.map((item) =>
    lineKey(item) === key ? { ...item, qty: clamp(item.qty + line.qty) } : item,
  );
}

export const setQty = (lines, key, qty) =>
  lines.map((item) => (lineKey(item) === key ? { ...item, qty: clamp(qty) } : item));

export const removeLine = (lines, key) => lines.filter((item) => lineKey(item) !== key);

function findProblem(line, product) {
  if (!product) return 'Esta prenda ya no está en el catálogo.';
  if (!product.available) return 'Esta prenda se agotó.';
  if (!product.sizes.includes(line.size)) return 'Esta talla ya no está disponible.';
  const colorOk = product.colors.length ? product.colors.includes(line.color) : !line.color;
  return colorOk ? null : 'Revisa el color: las opciones cambiaron.';
}

export function resolveCart(lines, products) {
  const byId = new Map(products.map((product) => [product.id, product]));
  const items = lines.map((line) => {
    const product = byId.get(line.productId);
    const problem = findProblem(line, product);
    return {
      ...line,
      key: lineKey(line),
      product,
      problem,
      subtotal: problem ? 0 : currentPrice(product) * line.qty,
    };
  });
  return {
    items,
    total: items.reduce((sum, item) => sum + item.subtotal, 0),
    count: lines.reduce((sum, line) => sum + line.qty, 0),
    hasProblems: items.some((item) => item.problem),
  };
}

export function parseStoredCart(raw) {
  try {
    const data = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data
      .filter((line) => line && typeof line.productId === 'string' && typeof line.size === 'string')
      .map(({ productId, size, color, qty }) => ({
        productId,
        size,
        color: typeof color === 'string' ? color : '',
        qty: clamp(qty),
      }));
  } catch {
    return [];
  }
}
