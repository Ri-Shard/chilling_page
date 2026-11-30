import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/outfit';
import '@fontsource/amatic-sc/700.css';
import App from './App.jsx';
import { repo } from './lib/repo/index.js';
import './styles/base.css';
import './styles/store.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {repo ? (
      <App />
    ) : (
      <p className="empty" role="alert">
        La tienda todavía no está configurada: faltan VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY.
      </p>
    )}
  </StrictMode>,
);
