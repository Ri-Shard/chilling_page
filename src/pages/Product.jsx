import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, CaretLeft, CaretRight } from '@phosphor-icons/react';
import { useCart } from '../context/CartContext.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { currentPrice } from '../lib/format.js';
import { findProduct } from '../lib/slug.js';
import Price from '../components/Price.jsx';
import { repo } from '../lib/repo/index.js';
import { breadcrumbJsonLd, productDescription, productJsonLd } from '../lib/seo.js';
import { SITE_URL, useSeo } from '../lib/useSeo.js';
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

function MissingProductSeo({ slug }) {
  useSeo({
    path: `/producto/${encodeURIComponent(slug)}`,
    title: 'Prenda no disponible | Chilling',
    description: 'Esta prenda ya no está en el catálogo de Chilling.',
    noindex: true,
  });
  return null;
}

function ProductView({ product }) {
  const { add } = useCart();
  useSeo({
    path: `/producto/${product.slug}`,
    title: `${product.name} | Chilling Valledupar`,
    description: productDescription(product),
    image: product.images[0] ? repo.imageUrl(product.images[0]) : undefined,
    imageAlt: product.name,
    type: 'product',
    price: currentPrice(product),
    jsonLd: [productJsonLd(product, SITE_URL, repo.imageUrl), breadcrumbJsonLd(product, SITE_URL)],
  });
  const only = (list) => (list.length === 1 ? list[0] : '');
  const [photo, setPhoto] = useState(0);
  const [size, setSize] = useState(() => only(product.sizes));
  const [color, setColor] = useState(() => only(product.colors));
  const [qty, setQty] = useState(1);

  const swipeStart = useRef(null);
  const total = product.images.length;

  function handleSubmit(event) {
    event.preventDefault();
    add({ productId: product.id, size, color, qty });
  }

  const go = (step) => setPhoto((current) => (current + step + total) % total);

  function handleKeyDown(event) {
    if (event.key === 'ArrowLeft') go(-1);
    if (event.key === 'ArrowRight') go(1);
  }

  function handlePointerUp(event) {
    if (swipeStart.current === null || total < 2) return;
    const distance = event.clientX - swipeStart.current;
    swipeStart.current = null;
    if (Math.abs(distance) < 40) return;
    go(distance < 0 ? 1 : -1);
  }

  return (
    <div className="product">
      <div>
        <div
          className="gallery"
          onKeyDown={total > 1 ? handleKeyDown : undefined}
          onPointerDown={(event) => {
            swipeStart.current = event.clientX;
          }}
          onPointerUp={handlePointerUp}
          onPointerCancel={() => {
            swipeStart.current = null;
          }}
        >
          <ProductPhoto image={product.images[photo] ?? product.images[0]} alt={`${product.name}, foto ${photo + 1} de ${Math.max(total, 1)}`} eager />
          {total > 1 && (
            <>
              <button type="button" className="gallery-arrow gallery-prev" onClick={() => go(-1)} aria-label="Foto anterior">
                <CaretLeft aria-hidden="true" />
              </button>
              <button type="button" className="gallery-arrow gallery-next" onClick={() => go(1)} aria-label="Foto siguiente">
                <CaretRight aria-hidden="true" />
              </button>
              <p className="gallery-count" role="status">
                {photo + 1} / {total}
              </p>
            </>
          )}
        </div>
        {total > 1 && (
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
        <Price product={product} className="product-price" />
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
  const { slug } = useParams();
  const { status, products, reload } = useStore();
  const product = findProduct(products, slug);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [product?.id]);

  // Enlaces antiguos con el id: se cambian por la dirección con el nombre.
  if (product && product.slug !== slug) return <Navigate to={`/producto/${product.slug}`} replace />;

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
          <>
            <MissingProductSeo slug={slug} />
            <p className="empty">Esta prenda ya no está en el catálogo.</p>
          </>
        ))}
    </div>
  );
}
