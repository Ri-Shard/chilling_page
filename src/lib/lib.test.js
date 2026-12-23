import { describe, expect, it, vi } from 'vitest';
import { addLine, lineKey, MAX_QTY, parseStoredCart, resolveCart, setQty } from './cart.js';
import { normalizePhone, parseList, parsePrice } from './format.js';
import { buildOrderMessage, whatsappUrl } from './whatsapp.js';
import { saveProductWithImages } from './saveProductWithImages.js';

const body = { id: 'a', slug: 'body-ana', name: 'Body Ana', price: 45000, sizes: ['S', 'M'], colors: ['Negro'], available: true };
const line = { productId: 'a', size: 'S', color: 'Negro', qty: 1 };

describe('carrito', () => {
  it('suma la cantidad de la misma talla y color, y separa las distintas', () => {
    let lines = addLine([], line);
    lines = addLine(lines, { ...line, qty: 2 });
    lines = addLine(lines, { ...line, size: 'M' });
    expect(lines.map((item) => item.qty)).toEqual([3, 1]);
  });

  it('limita la cantidad', () => {
    const key = lineKey(line);
    expect(setQty([line], key, 999)[0].qty).toBe(MAX_QTY);
    expect(setQty([line], key, 0)[0].qty).toBe(1);
  });

  it('usa el precio actual del catálogo', () => {
    expect(resolveCart([{ ...line, qty: 2 }], [{ ...body, price: 50000 }]).total).toBe(100000);
  });

  it.each([
    ['retirada', []],
    ['agotada', [{ ...body, available: false }]],
    ['sin esa talla', [{ ...body, sizes: ['M'] }]],
    ['sin ese color', [{ ...body, colors: ['Rojo'] }]],
  ])('marca una prenda %s y no la cobra', (_, products) => {
    const cart = resolveCart([line], products);
    expect(cart.hasProblems).toBe(true);
    expect(cart.total).toBe(0);
  });

  it('ignora datos guardados dañados', () => {
    expect(parseStoredCart('no es json')).toEqual([]);
    expect(parseStoredCart('{"a":1}')).toEqual([]);
    expect(parseStoredCart('[null,{"productId":1}]')).toEqual([]);
    expect(parseStoredCart(null)).toEqual([]);
  });
});

describe('formato', () => {
  it('interpreta precios, teléfonos y listas', () => {
    expect(parsePrice('$45.900')).toBe(45900);
    expect(normalizePhone('324 517 7612')).toBe('573245177612');
    expect(normalizePhone('+57 324 517 7612')).toBe('573245177612');
    expect(parseList(' S, M ,s,, L')).toEqual(['S', 'M', 'L']);
  });
});

describe('pedido por WhatsApp', () => {
  const message = buildOrderMessage(
    resolveCart([{ ...line, qty: 2 }], [body]),
    { name: 'Laura', city: 'Valledupar', address: '  ', notes: 'Talla & color #1' },
    'https://tienda.test',
  );

  it('incluye prendas, totales y datos, sin campos vacíos', () => {
    expect(message).toContain('*Body Ana*\nTalla S, Color Negro\n2 x $45.000 = $90.000');
    expect(message).toContain('*Subtotal: $90.000*');
    expect(message).toContain('https://tienda.test/producto/body-ana');
    expect(message).toContain('Ciudad: Valledupar');
    expect(message).not.toContain('Dirección');
  });

  it('codifica el texto completo en el enlace', () => {
    const url = new URL(whatsappUrl('573245177612', message));
    expect(url.origin + url.pathname).toBe('https://wa.me/573245177612');
    expect(url.searchParams.get('text')).toBe(message);
  });
});

describe('guardar prenda con fotos', () => {
  const makeRepo = (overrides) => ({
    uploadImage: vi.fn(async () => 'nueva.jpg'),
    saveProduct: vi.fn(async (product) => product),
    removeImages: vi.fn(async () => {}),
    ...overrides,
  });

  it('conserva el orden y borra las fotos quitadas', async () => {
    const repo = makeRepo();
    const saved = await saveProductWithImages(repo, {}, [{ blob: 1 }, { ref: 'b.jpg' }], ['a.jpg', 'b.jpg']);
    expect(saved.images).toEqual(['nueva.jpg', 'b.jpg']);
    expect(repo.removeImages).toHaveBeenCalledWith(['a.jpg']);
  });

  it('si falla el guardado, borra solo lo recién subido', async () => {
    const repo = makeRepo({ saveProduct: vi.fn(async () => { throw new Error('sin permiso'); }) });
    await expect(
      saveProductWithImages(repo, {}, [{ blob: 1 }, { ref: 'b.jpg' }], ['a.jpg', 'b.jpg']),
    ).rejects.toThrow('sin permiso');
    expect(repo.removeImages.mock.calls).toEqual([[['nueva.jpg']]]);
  });
});

describe('precio en promo', () => {
  const line = { productId: 'a', size: 'S', color: 'Negro', qty: 2 };
  it('cobra el precio en promo si es menor', () => {
    expect(resolveCart([line], [{ ...body, sale_price: 30000 }]).total).toBe(60000);
  });
  it('ignora una promo mayor o igual al precio normal', () => {
    expect(resolveCart([line], [{ ...body, sale_price: 45000 }]).total).toBe(90000);
  });
});
