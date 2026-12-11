import { getFamiliaArmado } from '../UI/categoriasMeta';
import { normalizeText, normalizeProduct } from '../../utils/productUtils';

export const steps = [
  { id: 'procesador', label: 'Procesador' },
  { id: 'motherboard', label: 'Placa madre' },
  { id: 'ram', label: 'Memoria RAM' },
  { id: 'almacenamiento', label: 'Almacenamiento' },
  { id: 'gpu', label: 'Placa de video' },
  { id: 'fuente', label: 'Fuente' },
  { id: 'gabinete', label: 'Gabinete' },
  { id: 'cooler', label: 'Refrigeración' },
];

// Un paso por familia aunque el catálogo divida discos o procesadores en subcategorías.
export function availableSteps(categories) {
  const ids = new Map(steps.map(step => [step.id, new Set()]));
  for (const category of categories) {
    if (category.deletedAt || category.id == null) continue;
    ids.get(getFamiliaArmado(category.nombre))?.add(category.id);
  }
  return steps.map(step => ({ ...step, categoryIds: [...ids.get(step.id)] }))
    .filter(step => step.categoryIds.length > 0);
}

export function builderProducts(batches) {
  const unique = new Map();
  for (const raw of batches.flat()) {
    if (raw.deletedAt || raw.id == null) continue;
    const product = normalizeProduct(raw);
    if (product.categorias.some(name => /^(computadoras|pcs? (armadas?|armados?)|notebooks?)$/.test(normalizeText(name)))) continue;
    unique.set(product.id, product);
  }
  return [...unique.values()];
}

export function productFinish(product) {
  if (!product) return null;
  for (const value of [product.color?.nombre ?? product.color, product.nombre]) {
    const text = normalizeText(value);
    const white = /\b(blanc[oa]s?|white|snow)\b/.test(text);
    const black = /\b(negr[oa]s?|black)\b/.test(text);
    if (white !== black) return white ? 'blanco' : 'negro';
  }
  return null;
}

export const priceText = value => '$ ' + Number(value).toLocaleString('es-AR');
