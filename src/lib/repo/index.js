import { createSupabaseRepo } from './supabaseRepo.js';
import { createDemoRepo } from './demoRepo.js';

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Sin credenciales: modo demo en desarrollo, y `null` en producción para que
// nunca se publique un panel sin contraseña real.
export const repo =
  url && anonKey
    ? createSupabaseRepo(url, anonKey)
    : import.meta.env.DEV
      ? createDemoRepo()
      : null;
