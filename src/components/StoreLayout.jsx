import { Link, Outlet } from 'react-router-dom';
import { Handbag, InstagramLogo, WhatsappLogo } from '@phosphor-icons/react';
import { useCart } from '../context/CartContext.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { whatsappUrl } from '../lib/whatsapp.js';
import CartDrawer from './CartDrawer.jsx';

const INSTAGRAM = 'https://www.instagram.com/chilling_vup/';

export default function StoreLayout() {
  const { lines, open } = useCart();
  const { settings } = useStore();
  const count = lines.reduce((sum, line) => sum + line.qty, 0);

  return (
    <>
      <p className="announcement">Envíos a toda Colombia</p>
      <header className="site-header">
        <div className="wrap site-header-row">
          <Link to="/" className="wordmark logo">
            chilling
          </Link>
          <nav aria-label="Principal">
            <Link to="/#catalogo">Catálogo</Link>
            <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" aria-label="Instagram de Chilling" className="icon-button">
              <InstagramLogo aria-hidden="true" />
            </a>
            <button type="button" className="icon-button cart-button" onClick={open} aria-label={`Abrir carrito, ${count} prendas`}>
              <Handbag aria-hidden="true" />
              {count > 0 && <span className="cart-count">{count}</span>}
            </button>
          </nav>
        </div>
      </header>

      <main>
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="wrap site-footer-row">
          <div>
            <p className="wordmark logo">chilling</p>
            <p>Bodys, tops y básicos. Valledupar, Cesar.</p>
          </div>
          <div className="footer-links">
            <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer">
              <InstagramLogo aria-hidden="true" /> @chilling_vup
            </a>
            {settings && (
              <a href={whatsappUrl(settings.whatsapp)} target="_blank" rel="noopener noreferrer">
                <WhatsappLogo aria-hidden="true" /> Escríbenos
              </a>
            )}
          </div>
        </div>
      </footer>

      <CartDrawer />
    </>
  );
}
