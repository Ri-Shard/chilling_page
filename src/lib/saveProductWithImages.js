/**
 * Guarda un producto cuyas fotos son `{ ref }` (ya subidas) o `{ blob }` (nuevas).
 * Si algo falla, borra lo recién subido. Las fotos quitadas se borran solo
 * después de guardar, para no dejar un producto apuntando a fotos borradas.
 */
export async function saveProductWithImages(repo, product, photos, previousRefs = []) {
  const uploaded = [];
  let saved;
  try {
    const images = [];
    for (const photo of photos) {
      if (photo.ref) {
        images.push(photo.ref);
      } else {
        const ref = await repo.uploadImage(photo.blob);
        uploaded.push(ref);
        images.push(ref);
      }
    }
    saved = await repo.saveProduct({ ...product, images });
  } catch (error) {
    await repo.removeImages(uploaded).catch(() => {});
    throw error;
  }

  const removed = previousRefs.filter((ref) => !saved.images.includes(ref));
  // El producto ya quedó guardado: una foto huérfana no debe mostrarse como error.
  await repo.removeImages(removed).catch(() => {});
  return saved;
}
