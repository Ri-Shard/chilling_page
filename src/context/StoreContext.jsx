import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { repo } from '../lib/repo/index.js';
import { withSlugs } from '../lib/slug.js';

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [state, setState] = useState({ status: 'loading', products: [], settings: null });

  const reload = useCallback(async () => {
    try {
      const [products, settings] = await Promise.all([repo.listProducts(), repo.getSettings()]);
      setState({ status: 'ready', products: withSlugs(products), settings });
    } catch (error) {
      console.error(error);
      // Si ya había catálogo, se conserva.
      setState((current) =>
        current.status === 'ready' ? current : { ...current, status: 'error' },
      );
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return <StoreContext value={{ ...state, reload }}>{children}</StoreContext>;
}

export const useStore = () => useContext(StoreContext);
