import { useState } from 'react';
import { PencilSimple, Plus, Trash } from '@phosphor-icons/react';
import { useStore } from '../../context/StoreContext.jsx';
import { repo } from '../../lib/repo/index.js';
import { currentPrice, formatPrice, isOnSale } from '../../lib/format.js';
import ProductPhoto from '../../components/ProductPhoto.jsx';
import ProductForm from './ProductForm.jsx';
import SettingsForm from './SettingsForm.jsx';

export default function Dashboard() {
  const { status, products, reload } = useStore();
  const [editing, setEditing] = useState(null); // null | 'new' | producto
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  async function run(product, action, message) {
    setBusyId(product.id);
    setError('');
    try {
      await action();
      await reload();
    } catch (cause) {
      console.error(cause);
      setError(message);
    } finally {
      setBusyId(null);
    }
  }

  const toggleAvailable = (product) =>
    run(
      product,
      () => repo.saveProduct({ ...product, available: !product.available }),
      'No se pudo cambiar la disponibilidad.',
    );

  function deleteProduct(product) {
    if (!window.confirm(`¿Eliminar "${product.name}" y sus fotos? No se puede deshacer.`)) return;
    run(
      product,
      async () => {
        await repo.deleteProduct(product.id);
        await repo.removeImages(product.images).catch(console.error);
      },
      'No se pudo eliminar la prenda.',
    );
  }

  if (status === 'loading') return <p role="status">Cargando prendas…</p>;
  if (status === 'error') {
    return (
      <div className="empty" role="alert">
        <p>No pudimos cargar las prendas.</p>
        <button type="button" className="button" onClick={reload}>
          Reintentar
        </button>
      </div>
    );
  }

  if (editing) {
    return (
      <ProductForm
        product={editing === 'new' ? null : editing}
        categories={[...new Set(products.map((product) => product.category))]}
        onDone={async () => {
          await reload();
          setEditing(null);
        }}
        onCancel={() => setEditing(null)}
      />
    );
  }

  const term = search.trim().toLowerCase();
  const visible = products.filter((product) =>
    `${product.name} ${product.category}`.toLowerCase().includes(term),
  );

  return (
    <>
      <div className="toolbar">
        <h1>Prendas ({products.length})</h1>
        <button type="button" className="button" onClick={() => setEditing('new')}>
          <Plus aria-hidden="true" /> Nueva prenda
        </button>
      </div>

      {products.length > 0 && (
        <label className="search">
          Buscar
          <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} />
        </label>
      )}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {!products.length && <p className="empty">Todavía no hay prendas. Crea la primera.</p>}
      {products.length > 0 && !visible.length && <p className="empty">Nada coincide con tu búsqueda.</p>}

      <ul className="admin-list">
        {visible.map((product) => (
          <li key={product.id}>
            <ProductPhoto image={product.images[0]} alt={product.name} className="admin-thumb" />
            <div className="admin-item">
              <strong>{product.name}</strong>
              <span className="muted">
                {product.category}, {formatPrice(currentPrice(product))}
                {isOnSale(product) && ' (promo)'}
              </span>
              <label className="check">
                <input
                  type="checkbox"
                  checked={product.available}
                  disabled={busyId === product.id}
                  onChange={() => toggleAvailable(product)}
                />
                Disponible
              </label>
            </div>
            <div className="admin-item-actions">
              <button type="button" className="icon-button" onClick={() => setEditing(product)} aria-label={`Editar ${product.name}`}>
                <PencilSimple aria-hidden="true" />
              </button>
              <button
                type="button"
                className="icon-button"
                onClick={() => deleteProduct(product)}
                disabled={busyId === product.id}
                aria-label={`Eliminar ${product.name}`}
              >
                <Trash aria-hidden="true" />
              </button>
            </div>
          </li>
        ))}
      </ul>

      <SettingsForm />
    </>
  );
}
