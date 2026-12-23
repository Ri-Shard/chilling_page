import { currentPrice, formatPrice } from './format.js';

export function buildOrderMessage({ items, total }, customer, origin) {
  const products = items.map((item, index) => {
    const options = [`Talla ${item.size}`, item.color && `Color ${item.color}`]
      .filter(Boolean)
      .join(', ');
    return [
      `${index + 1}. *${item.product.name}*`,
      options,
      `${item.qty} x ${formatPrice(currentPrice(item.product))} = ${formatPrice(item.subtotal)}`,
      `${origin}/producto/${item.product.slug}`,
    ].join('\n');
  });

  const details = [
    ['Nombre', customer.name],
    ['Ciudad', customer.city],
    ['Dirección', customer.address],
    ['Notas', customer.notes],
  ]
    .filter(([, value]) => value?.trim())
    .map(([label, value]) => `${label}: ${value.trim()}`);

  return [
    'Hola Chilling, quiero hacer este pedido:',
    products.join('\n\n'),
    `*Subtotal: ${formatPrice(total)}*\nEl envío lo confirmamos por este chat.`,
    details.join('\n'),
  ].join('\n\n');
}

export const whatsappUrl = (phone, message) =>
  `https://wa.me/${phone}${message ? `?text=${encodeURIComponent(message)}` : ''}`;
