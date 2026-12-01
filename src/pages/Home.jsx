import { useEffect } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { useStore } from '../context/StoreContext.jsx';
import { formatPrice } from '../lib/format.js';
import { HOME_DESCRIPTION, HOME_TITLE, organizationJsonLd } from '../lib/seo.js';
import { SITE_URL, useSeo } from '../lib/useSeo.js';
import ProductPhoto from '../components/ProductPhoto.jsx';

function ProductCard({ product }) {
  return (
    <li>
      <Link to={`/producto/${product.id}`} className="card">
        <ProductPhoto image={product.images[0]} alt={product.name} />
        <span className="card-name">{product.name}</span>
        <span className="card-price">{formatPrice(product.price)}</span>
        {!product.available && <span className="sold-out">Agotado</span>}
      </Link>
    </li>
  );
}

function Hero({ product }) {
  return (
    <section className="wrap hero">
      <div className="hero-copy">
        <h1 className="wordmark">stay chill</h1>
        <p>Bodys, tops y básicos desde Valledupar. Arma tu carrito y pide por WhatsApp.</p>
        <a href="#catalogo" className="button">
          Ver catálogo
        </a>
      </div>
      {product ? (
        <Link to={`/producto/${product.id}`} className="hero-photo">
          <ProductPhoto image={product.images[0]} alt={product.name} eager />
        </Link>
      ) : (
        <div className="hero-block" aria-hidden="true">
          <span className="wordmark">chilling</span>
        </div>
      )}
    </section>
  );
}

function CatalogBody({ status, products, visible, reload }) {
  if (status === 'loading') {
    return (
      <ul className="grid" aria-label="Cargando catálogo">
        {[0, 1, 2, 3].map((index) => (
          <li key={index} className="skeleton" />
        ))}
      </ul>
    );
  }
  if (status === 'error') {
    return (
      <div className="empty" role="alert">
        <p>No pudimos cargar el catálogo. Revisa tu conexión.</p>
        <button type="button" className="button" onClick={reload}>
          Reintentar
        </button>
      </div>
    );
  }
  if (!products.length) {
    return <p className="empty">Pronto subiremos las primeras prendas.</p>;
  }
  return (
    <ul className="grid">
      {visible.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </ul>
  );
}

const HOME_JSON_LD = [organizationJsonLd(SITE_URL)];

export default function Home() {
  useSeo({ title: HOME_TITLE, description: HOME_DESCRIPTION, jsonLd: HOME_JSON_LD });
  const { status, products, reload } = useStore();
  const [params, setParams] = useSearchParams();
  const { hash } = useLocation();

  useEffect(() => {
    if (hash) document.querySelector(hash)?.scrollIntoView();
  }, [hash]);

  const categories = [...new Set(products.map((product) => product.category))].sort();
  const selected = categories.includes(params.get('categoria')) ? params.get('categoria') : null;

  // Disponibles primero; dentro de ellas, las destacadas.
  const visible = products
    .filter((product) => !selected || product.category === selected)
    .sort((a, b) => b.available - a.available || b.featured - a.featured);

  const heroProduct = products.find((p) => p.featured && p.available && p.images.length);

  return (
    <>
      <Hero product={heroProduct} />

      <section id="catalogo" className="wrap catalog" aria-labelledby="catalog-title">
        <h2 id="catalog-title">Catálogo de bodys, tops y básicos</h2>
        {categories.length > 1 && (
          <div className="chips" role="group" aria-label="Filtrar por categoría">
            {[null, ...categories].map((category) => (
              <button
                key={category ?? 'todo'}
                type="button"
                className="chip"
                aria-pressed={selected === category}
                onClick={() =>
                  setParams(category ? { categoria: category } : {}, { replace: true, preventScrollReset: true })
                }
              >
                {category ?? 'Todo'}
              </button>
            ))}
          </div>
        )}
        <CatalogBody status={status} products={products} visible={visible} reload={reload} />
      </section>

      <section className="how">
        <div className="wrap how-row">
          <h2>Cómo pedir</h2>
          <p>
            <strong>Elige</strong> la prenda, la talla y el color.
          </p>
          <p>
            <strong>Agrega</strong> al carrito todo lo que te guste.
          </p>
          <p>
            <strong>Envía</strong> el pedido por WhatsApp. Ahí acordamos el pago y el envío.
          </p>
        </div>
      </section>
    </>
  );
}
