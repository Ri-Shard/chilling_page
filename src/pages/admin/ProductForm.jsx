import { useEffect, useRef, useState } from 'react';
import { ImageSquare, Star, X } from '@phosphor-icons/react';
import { repo } from '../../lib/repo/index.js';
import { compressImage } from '../../lib/images.js';
import { formatPrice, parseList, parsePrice } from '../../lib/format.js';
import { saveProductWithImages } from '../../lib/saveProductWithImages.js';

const MAX_PHOTOS = 6;
const CATEGORIES = ['Bodys', 'Tops', 'Básicos', 'Faldas', 'Pantalones', 'Vestidos', 'Sets', 'Accesorios'];
const SIZES = ['Única', 'XS', 'S', 'M', 'L', 'XL'];

function PhotoPicker({ photos, onChange, onError, processing, setProcessing }) {
  async function addFiles(event) {
    const input = event.target;
    const files = [...input.files].slice(0, MAX_PHOTOS - photos.length);
    input.value = '';
    setProcessing(true);
    onError('');
    const added = [];
    for (const file of files) {
      try {
        const blob = await compressImage(file);
        added.push({ id: crypto.randomUUID(), blob, preview: URL.createObjectURL(blob) });
      } catch (cause) {
        onError(cause.message);
      }
    }
    onChange((current) => [...current, ...added]);
    setProcessing(false);
  }

  const makeCover = (photo) => onChange([photo, ...photos.filter((item) => item !== photo)]);

  return (
    <fieldset>
      <legend>Fotos (máximo {MAX_PHOTOS})</legend>
      <ul className="photo-list">
        {photos.map((photo, index) => (
          <li key={photo.id}>
            <img src={photo.preview} alt={`Foto ${index + 1}`} />
            <button
              type="button"
              className="photo-remove"
              onClick={() => onChange(photos.filter((item) => item !== photo))}
              aria-label={`Quitar foto ${index + 1}`}
            >
              <X aria-hidden="true" />
            </button>
            {index === 0 ? (
              <span className="photo-cover">Portada</span>
            ) : (
              <button type="button" className="photo-cover" onClick={() => makeCover(photo)}>
                <Star aria-hidden="true" /> Portada
              </button>
            )}
          </li>
        ))}
        {photos.length < MAX_PHOTOS && (
          <li>
            <label className="photo-add">
              <ImageSquare aria-hidden="true" />
              {processing ? 'Procesando…' : 'Agregar fotos'}
              <input type="file" accept="image/*" multiple onChange={addFiles} disabled={processing} className="visually-hidden" />
            </label>
          </li>
        )}
      </ul>
    </fieldset>
  );
}

export default function ProductForm({ product, categories, onDone, onCancel }) {
  const [form, setForm] = useState(() => ({
    name: product?.name ?? '',
    price: product ? String(product.price) : '',
    salePrice: product?.sale_price ? String(product.sale_price) : '',
    category: product?.category ?? '',
    description: product?.description ?? '',
    sizes: product?.sizes ?? [],
    otherSizes: '',
    colors: product?.colors.join(', ') ?? '',
    available: product?.available ?? true,
    featured: product?.featured ?? false,
  }));
  const [photos, setPhotos] = useState(() =>
    (product?.images ?? []).map((ref) => ({ id: ref, ref, preview: repo.imageUrl(ref) })),
  );
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [processing, setProcessing] = useState(false);

  // Libera las vistas previas al cerrar el formulario.
  const photosRef = useRef(photos);
  photosRef.current = photos;
  useEffect(
    () => () => photosRef.current.forEach((photo) => photo.blob && URL.revokeObjectURL(photo.preview)),
    [],
  );

  const field = (name) => ({
    value: form[name],
    onChange: (event) => setForm({ ...form, [name]: event.target.value }),
  });
  const checkbox = (name) => ({
    type: 'checkbox',
    checked: form[name],
    onChange: (event) => setForm({ ...form, [name]: event.target.checked }),
  });

  const sizeOptions = [...new Set([...SIZES, ...form.sizes])];
  const toggleSize = (size) =>
    setForm({
      ...form,
      sizes: form.sizes.includes(size) ? form.sizes.filter((item) => item !== size) : [...form.sizes, size],
    });

  const price = parsePrice(form.price);
  const salePrice = parsePrice(form.salePrice);

  async function handleSubmit(event) {
    event.preventDefault();
    if (processing) return setError('Espera a que terminen de procesarse las fotos.');
    const sizes = parseList([...form.sizes, form.otherSizes].join(','));
    if (!form.name.trim() || !form.category.trim()) return setError('Escribe el nombre y la categoría.');
    if (!price) return setError('Escribe un precio mayor que cero.');
    if (salePrice && salePrice >= price) return setError('El precio en promo debe ser menor que el precio normal.');
    if (!sizes.length) return setError('Elige al menos una talla.');
    if (!photos.length) return setError('Agrega al menos una foto.');

    setSaving(true);
    setError('');
    const { otherSizes, salePrice: _sale, ...fields } = form;
    try {
      await saveProductWithImages(
        repo,
        {
          ...(product && { id: product.id, created_at: product.created_at }),
          ...fields,
          name: form.name.trim(),
          category: form.category.trim(),
          description: form.description.trim(),
          price,
          sale_price: salePrice || null,
          sizes,
          colors: parseList(form.colors),
        },
        photos,
        product?.images,
      );
    } catch (cause) {
      console.error(cause);
      setError('No se pudo guardar. Revisa tu conexión e inténtalo de nuevo.');
      return setSaving(false);
    }
    return onDone();
  }

  return (
    <form className="panel" onSubmit={handleSubmit} noValidate>
      <h1>{product ? 'Editar prenda' : 'Nueva prenda'}</h1>

      <PhotoPicker
        photos={photos}
        onChange={setPhotos}
        onError={setError}
        processing={processing}
        setProcessing={setProcessing}
      />

      <label>
        Nombre
        <input {...field('name')} maxLength={120} placeholder="Ej: Body manga larga" />
      </label>
      <div className="form-row">
        <label>
          Precio (COP)
          <input {...field('price')} inputMode="numeric" maxLength={11} placeholder="Ej: 45000" />
          <small className="muted">{price ? formatPrice(price) : ' '}</small>
        </label>
        <label>
          <span>
            Precio en promo <span className="muted">(opcional)</span>
          </span>
          <input {...field('salePrice')} inputMode="numeric" maxLength={11} placeholder="Ej: 35000" />
          <small className="muted">
            {salePrice ? formatPrice(salePrice) : 'Déjalo vacío para quitar la promo'}
          </small>
        </label>
      </div>
      <div className="form-row">
        <label>
          Categoría
          <input {...field('category')} list="categories" maxLength={40} />
          <datalist id="categories">
            {[...new Set([...categories, ...CATEGORIES])].map((category) => (
              <option key={category} value={category} />
            ))}
          </datalist>
        </label>
      </div>

      <fieldset className="options">
        <legend>Tallas disponibles</legend>
        {sizeOptions.map((size) => (
          <label key={size} className="chip">
            <input type="checkbox" checked={form.sizes.includes(size)} onChange={() => toggleSize(size)} />
            {size}
          </label>
        ))}
      </fieldset>
      <label>
        <span>
          Otras tallas <span className="muted">(separadas por coma)</span>
        </span>
        <input {...field('otherSizes')} placeholder="Ej: 6, 8, 10" />
      </label>
      <label>
        <span>
          Colores <span className="muted">(opcional, separados por coma)</span>
        </span>
        <input {...field('colors')} placeholder="Ej: Negro, Crema" />
      </label>
      <label>
        <span>
          Descripción <span className="muted">(opcional)</span>
        </span>
        <textarea {...field('description')} rows={3} maxLength={2000} />
      </label>

      <label className="check">
        <input {...checkbox('available')} /> Disponible para la venta
      </label>
      <label className="check">
        <input {...checkbox('featured')} /> Destacar en la portada
      </label>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <div className="form-actions">
        <button type="submit" className="button" disabled={saving || processing}>
          {saving ? 'Guardando…' : 'Guardar prenda'}
        </button>
        <button type="button" className="button button-quiet" onClick={onCancel} disabled={saving}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
