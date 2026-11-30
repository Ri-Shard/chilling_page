import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from '@phosphor-icons/react';
import { useCart } from '../context/CartContext.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { formatPrice } from '../lib/format.js';
import ProductPhoto from '../components/ProductPhoto.jsx';
import QtyStepper from '../components/QtyStepper.jsx';

function Options({ legend, name, options, value, onChange }) {
  return (
    <fieldset className="options">
      <legend>{legend}</legend>
      {options.map((option) => (
        <label key={option} className="chip">
          <input type="radio" name={name} value={option} checked={value === option} onChange={() => onChange(option)} required />
          {option}
        </label>
      ))}
    </fieldset>
  );
}

function ProductView({ product }) {
  const { add } = useCart();
  const only = (list) => (list.length === 1 ? list[0] : '');
  const [photo, setPhoto] = useState(0);
  const [size, setSize] = useState(() => only(product.sizes));
  const [color, setColor] = useState(() => only(product.colors));
  const [qty, setQty] = useState(1);

  function handleSubmit(event) {
    event.preventDefault();
    add({ productId: product.id, size, color, qty });
  }

  return (
    <div className="product">
      <div>
        <ProductPhoto image={product.images[photo] ?? product.images[0]} alt={product.name} eager />
        {product.images.length > 1 && (
          <div className="thumbs">
            {product.images.map((image, index) => (
              <button key={image} type="button" onClick={() => setPhoto(index)} aria-pressed={photo === index} aria-label={`Ver foto ${index + 1}`}>
                <ProductPhoto image={image} alt="" />
              </button>
            ))}
          </div>
        )}
      </div>

      <form className="product-info" onSubmit={handleSubmit}>
        <p className="muted">{product.category}</p>
        <h1>{product.name}</h1>
        <p className="product-price">{formatPrice(product.price)}</p>
        {product.description && <p className="description">{product.description}</p>}

        {product.available ? (
          <>
            <Options legend="Talla" name="size" options={product.sizes} value={size} onChange={setSize} />
            {product.colors.length > 0 && (
              <Options legend="Color" name="color" options={product.colors} value={color} onChange={setColor} />
            )}
            <div className="buy-row">
              <QtyStepper value={qty} onChange={setQty} label="Cantidad" />
              <button type="submit" className="button">
                Agregar al carrito
              </button>
            </div>
          </>
        ) : (
          <p className="sold-out">Agotado por ahora</p>
        )}
      </form>
    </div>
  );
}

export default function Product() {
  const { id } = useParams();
  const { status, products, reload } = useStore();
  const product = products.find((item) => item.id === id);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  useEffect(() => {
    if (!product) return undefined;
    document.title = `${product.name} | Chilling`;
    return () => {
      document.title = 'Chilling | Bodys, tops y básicos';
    };
  }, [product]);

  return (
    <div className="wrap product-page">
      <Link to="/#catalogo" className="back">
        <ArrowLeft aria-hidden="true" /> Catálogo
      </Link>
      {status === 'loading' && <div className="skeleton product-skeleton" role="status" aria-label="Cargando prenda" />}
      {status === 'error' && (
        <div className="empty" role="alert">
          <p>No pudimos cargar esta prenda.</p>
          <button type="button" className="button" onClick={reload}>
            Reintentar
          </button>
        </div>
      )}
      {status === 'ready' &&
        (product ? (
          <ProductView key={product.id} product={product} />
        ) : (
          <p className="empty">Esta prenda ya no está en el catálogo.</p>
        ))}
    </div>
  );
}
