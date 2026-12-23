import { describe, expect, it } from 'vitest';
import { findProduct, slugify, withSlugs } from './slug.js';

describe('direcciones de prendas', () => {
  it('convierte el nombre quitando tildes y símbolos', () => {
    expect(slugify('  Básico "Niña" #1 ')).toBe('basico-nina-1');
    expect(slugify('✨')).toBe('prenda');
  });

  it('numera los nombres repetidos, dejando el limpio a la más antigua', () => {
    const list = withSlugs([
      { id: 'c', name: 'Top 2', created_at: '2026-01-03' },
      { id: 'b', name: 'Top', created_at: '2026-01-02' },
      { id: 'a', name: 'Top', created_at: '2026-01-01' },
    ]);
    expect(list.map((item) => item.slug)).toEqual(['top-2-2', 'top-2', 'top']);
  });

  it('encuentra por nombre y también por el id de enlaces antiguos', () => {
    const list = withSlugs([{ id: 'x1', name: 'Body Ana' }]);
    expect(findProduct(list, 'body-ana')?.id).toBe('x1');
    expect(findProduct(list, 'x1')?.id).toBe('x1');
    expect(findProduct(list, 'otra')).toBeUndefined();
  });
});
