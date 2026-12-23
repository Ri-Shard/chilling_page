import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash, WhatsappLogo, X } from '@phosphor-icons/react';
import { useCart } from '../context/CartContext.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { resolveCart } from '../lib/cart.js';
import { formatPrice } from '../lib/format.js';
import { buildOrderMessage, whatsappUrl } from '../lib/whatsapp.js';
import ProductPhoto from './ProductPhoto.jsx';
import QtyStepper from './QtyStepper.jsx';

const CUSTOMER_KEY = 'chilling:customer';
const EMPTY_CUSTOMER = { name: '', city: '', address: '', notes: '' };

function loadCustomer() {
  try {
    return { ...EMPTY_CUSTOMER, ...JSON.parse(localStorage.getItem(CUSTOMER_KEY)), notes: '' };
  } catch {
    return EMPTY_CUSTOMER;
  }
}

function CartLine({ item }) {
  const { setQty, remove, close } = useCart();
  const name = item.product?.name ?? 'Prenda retirada';

  return (
    <li className="cart-line">
      <ProductPhoto image={item.product?.images[0]} alt={name} className="cart-thumb" />
      <div className="cart-line-body">
        {item.product ? (
          <Link to={`/producto/${item.product.slug}`} onClick={close} className="cart-line-name">
            {name}
          </Link>
        ) : (
          <span className="cart-line-name">{name}</span>
        )}
        <p className="muted">
          {[`Talla ${item.size}`, item.color].filter(Boolean).join(', ')}
        </p>
        {item.problem ? (
          <p className="error" role="alert">
            {item.problem} Quítala para enviar el pedido.
          </p>
        ) : (
          <div className="cart-line-foot">
            <QtyStepper value={item.qty} onChange={(qty) => setQty(item.key, qty)} label={`Cantidad de ${name}`} />
            <strong>{formatPrice(item.subtotal)}</strong>
          </div>
        )}
      </div>
      <button type="button" className="icon-button" onClick={() => remove(item.key)} aria-label={`Eliminar ${name}`}>
        <Trash aria-hidden="true" />
      </button>
    </li>
  );
}

function CheckoutForm({ cart }) {
  const { settings } = useStore();
  const { clear } = useCart();
  const [customer, setCustomer] = useState(loadCustomer);
  const [sentUrl, setSentUrl] = useState('');

  const field = (name) => ({
    value: customer[name],
    onChange: (event) => setCustomer({ ...customer, [name]: event.target.value }),
  });

  function handleSubmit(event) {
    event.preventDefault();
    const url = whatsappUrl(settings.whatsapp, buildOrderMessage(cart, customer, window.location.origin));
    try {
      localStorage.setItem(CUSTOMER_KEY, JSON.stringify(customer));
    } catch {
      // Opcional: solo sirve para no volver a escribir los datos.
    }
    setSentUrl(url);
    // Se abre dentro del clic para que el navegador no lo bloquee.
    window.open(url, '_blank', 'noopener');
  }

  return (
    <form className="checkout" onSubmit={handleSubmit}>
      <label>
        Nombre
        <input {...field('name')} required pattern=".*\S.*" autoComplete="name" maxLength={80} />
      </label>
      <label>
        Ciudad
        <input {...field('city')} required pattern=".*\S.*" autoComplete="address-level2" maxLength={80} />
      </label>
      <label>
        <span>
          Dirección <span className="muted">(opcional)</span>
        </span>
        <input {...field('address')} autoComplete="street-address" maxLength={160} />
      </label>
      <label>
        <span>
          Notas <span className="muted">(opcional)</span>
        </span>
        <textarea {...field('notes')} rows={2} maxLength={300} />
      </label>

      <div className="total-row">
        <span>Subtotal</span>
        <strong>{formatPrice(cart.total)}</strong>
      </div>
      <p className="muted">El valor del envío y el pago los acuerdas con la vendedora por chat.</p>

      <button type="submit" className="button button-block" disabled={cart.hasProblems}>
        <WhatsappLogo aria-hidden="true" weight="fill" />
        Enviar pedido por WhatsApp
      </button>

      {sentUrl && (
        <div className="sent" role="status">
          <p>
            Falta un paso: toca <strong>enviar</strong> en WhatsApp. Si no se abrió,{' '}
            <a href={sentUrl} target="_blank" rel="noopener noreferrer">
              ábrelo aquí
            </a>
            .
          </p>
          <button type="button" className="link-button" onClick={clear}>
            Ya lo envié, vaciar carrito
          </button>
        </div>
      )}
    </form>
  );
}

export default function CartDrawer() {
  const { lines, isOpen, close } = useCart();
  const { status, products, reload } = useStore();
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (isOpen && !dialog.open) {
      dialog.showModal();
      reload(); // precios y disponibilidad al día antes de enviar
    }
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen, reload]);

  const cart = resolveCart(lines, products);

  return (
    <dialog
      ref={ref}
      className="drawer"
      aria-labelledby="cart-title"
      onClose={close}
      onClick={(event) => event.target === ref.current && close()}
    >
      <div className="drawer-panel">
        <header className="drawer-header">
          <h2 id="cart-title">Tu carrito</h2>
          <button type="button" className="icon-button" onClick={close} aria-label="Cerrar carrito">
            <X aria-hidden="true" />
          </button>
        </header>

        {lines.length === 0 ? (
          <div className="empty">
            <p>Tu carrito está vacío.</p>
            <button type="button" className="button" onClick={close}>
              Seguir mirando
            </button>
          </div>
        ) : status !== 'ready' ? (
          <p className="empty" role="status">
            {status === 'loading' ? 'Cargando tu carrito…' : 'No pudimos cargar el catálogo. Revisa tu conexión.'}
          </p>
        ) : (
          <div className="drawer-body">
            <ul className="cart-lines">
              {cart.items.map((item) => (
                <CartLine key={item.key} item={item} />
              ))}
            </ul>
            <CheckoutForm cart={cart} />
          </div>
        )}
      </div>
    </dialog>
  );
}
