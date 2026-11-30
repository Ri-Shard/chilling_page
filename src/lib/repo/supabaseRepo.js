import { createClient } from '@supabase/supabase-js';

const BUCKET = 'product-images';

function unwrap({ data, error }) {
  if (error) throw error;
  return data;
}

export function createSupabaseRepo(url, anonKey) {
  const client = createClient(url, anonKey);
  const bucket = () => client.storage.from(BUCKET);

  return {
    isDemo: false,

    async listProducts() {
      return unwrap(
        await client.from('products').select('*').order('created_at', { ascending: false }),
      );
    },

    async getSettings() {
      return unwrap(await client.from('settings').select('whatsapp').eq('id', 1).single());
    },

    // `.single()` hace fallar la operación si los permisos no dejaron escribir nada.
    async saveProduct({ id, created_at, ...fields }) {
      const table = client.from('products');
      const query = id ? table.update(fields).eq('id', id) : table.insert(fields);
      return unwrap(await query.select().single());
    },

    async deleteProduct(id) {
      unwrap(await client.from('products').delete().eq('id', id).select().single());
    },

    async saveSettings(settings) {
      unwrap(await client.from('settings').update(settings).eq('id', 1).select().single());
    },

    async uploadImage(blob) {
      const path = `${crypto.randomUUID()}.jpg`;
      unwrap(
        await bucket().upload(path, blob, { contentType: 'image/jpeg', cacheControl: '31536000' }),
      );
      return path;
    },

    async removeImages(paths) {
      if (paths.length) unwrap(await bucket().remove(paths));
    },

    imageUrl: (path) => bucket().getPublicUrl(path).data.publicUrl,

    async getUser() {
      const { session } = unwrap(await client.auth.getSession());
      return session?.user ?? null;
    },

    async isAdmin() {
      return Boolean(unwrap(await client.rpc('is_admin')));
    },

    async signIn(email, password) {
      return unwrap(await client.auth.signInWithPassword({ email, password })).user;
    },

    async signOut() {
      unwrap(await client.auth.signOut());
    },
  };
}
