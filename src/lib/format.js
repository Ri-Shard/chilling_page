const cop = new Intl.NumberFormat('es-CO');

/** Precio vigente: el de promoción si existe y es menor que el normal. */
export const currentPrice = (product) =>
  product.sale_price && product.sale_price < product.price ? product.sale_price : product.price;

export const isOnSale = (product) => currentPrice(product) < product.price;

export const formatPrice = (value) => `$${cop.format(value)}`;

/** "45.900", "$45900" -> 45900 */
export const parsePrice = (text) => Number(String(text).replace(/\D/g, ''));

/** Deja solo dígitos y agrega el indicativo de Colombia a un celular local. */
export function normalizePhone(text) {
  const digits = String(text).replace(/\D/g, '');
  return digits.length === 10 && digits.startsWith('3') ? `57${digits}` : digits;
}

export const isValidPhone = (digits) => /^\d{10,15}$/.test(digits);

/** "S, M , m" -> ["S", "M"] */
export function parseList(text) {
  const seen = new Set();
  return String(text)
    .split(',')
    .map((item) => item.trim())
    .filter((item) => {
      const key = item.toLowerCase();
      if (!item || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}
