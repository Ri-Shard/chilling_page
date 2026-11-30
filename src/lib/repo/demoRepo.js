// Solo para desarrollo sin Supabase: todo queda en este navegador.
// No se incluye en la versión publicada (ver ./index.js).

const PRODUCTS = 'chilling:demo:products';
const SETTINGS = 'chilling:demo:settings';
const SESSION = 'chilling:demo:session';

const SEED = [
  ['Body de ejemplo', 'Bodys', 45000, ['S', 'M', 'L'], ['Negro', 'Crema']],
  ['Top de ejemplo', 'Tops', 35000, ['Única'], []],
  ['Básico de ejemplo', 'Básicos', 28000, ['S', 'M'], ['Blanco']],
].map(([name, category, price, sizes, colors], index) => ({
  id: `demo-${index + 1}`,
  name,
  category,
  price,
  sizes,
  colors,
  description: 'Producto de ejemplo para probar la tienda.',
  images: [],
  available: true,
  featured: index === 0,
  created_at: new Date(2026, 0, 3 - index).toISOString(),
}));

function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));

const toDataUrl = (blob) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });

export function createDemoRepo() {
  const products = () => read(PRODUCTS, SEED);

  return {
    isDemo: true,
    listProducts: async () => products(),
    getSettings: async () => read(SETTINGS, { whatsapp: '573245177612' }),
    async saveProduct(product) {
      const saved = product.id
        ? product
        : { ...product, id: crypto.randomUUID(), created_at: new Date().toISOString() };
      const rest = products().filter((item) => item.id !== saved.id);
      write(
        PRODUCTS,
        [saved, ...rest].sort((a, b) => b.created_at.localeCompare(a.created_at)),
      );
      return saved;
    },
    async deleteProduct(id) {
      write(PRODUCTS, products().filter((item) => item.id !== id));
    },
    async saveSettings(settings) {
      write(SETTINGS, settings);
    },
    uploadImage: toDataUrl,
    removeImages: async () => {},
    imageUrl: (ref) => ref,
    getUser: async () => read(SESSION, null),
    isAdmin: async () => true,
    async signIn(email) {
      const user = { email };
      write(SESSION, user);
      return user;
    },
    async signOut() {
      localStorage.removeItem(SESSION);
    },
  };
}
