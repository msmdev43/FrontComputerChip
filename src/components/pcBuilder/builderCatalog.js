
import { getFamiliaArmado } from '../UI/categoriasMeta';
import { normalizeText, normalizeProduct } from '../../utils/productUtils';

export const steps = [
  { id: 'plataforma', label: 'Plataforma', type: 'platform' },
  { id: 'motherboard', label: 'Placas Madre' },
  { id: 'procesador', label: 'Procesadores' },
  { id: 'cooler', label: 'Coolers' },
  { id: 'ram', label: 'Memorias RAM' },
  { id: 'almacenamiento', label: 'Almacenamiento' },
  { id: 'gpu', label: 'Placas de Video' },
  { id: 'fuente', label: 'Fuentes' },
  { id: 'gabinete', label: 'Gabinetes' },
  { id: 'extras', label: 'Extras' },
];

// Plataforma siempre aparece primero.
// Las demás familias aparecen únicamente si tienen categorías disponibles.
export function availableSteps(categories) {
  const ids = new Map(
    steps
      .filter(step => step.id !== 'plataforma')
      .map(step => [step.id, new Set()])
  );

  for (const category of categories) {
    if (category.deletedAt || category.id == null) continue;

    const familia = getFamiliaArmado(category.nombre);
    ids.get(familia)?.add(category.id);
  }

  const platformStep = steps.find(step => step.id === 'plataforma');

  const categorySteps = steps
    .filter(step => step.id !== 'plataforma')
    .map(step => ({
      ...step,
      categoryIds: [...ids.get(step.id)]
    }))
    .filter(step => step.categoryIds.length > 0);

  return [
    { ...platformStep, categoryIds: [] },
    ...categorySteps
  ];
}

export function builderProducts(batches) {
  const unique = new Map();

  for (const raw of batches.flat()) {
    if (raw.deletedAt || raw.id == null) continue;

    const product = normalizeProduct(raw);

    if (
      product.categorias.some(name =>
        /^(computadoras|pcs? (armadas?|armados?)|notebooks?)$/.test(
          normalizeText(name)
        )
      )
    ) {
      continue;
    }

    unique.set(product.id, product);
  }

  return [...unique.values()];
}

export function productFinish(product) {
  if (!product) return null;

  for (const value of [
    product.color?.nombre ?? product.color,
    product.nombre
  ]) {
    const text = normalizeText(value);
    const white = /\b(blanc[oa]s?|white|snow)\b/.test(text);
    const black = /\b(negr[oa]s?|black)\b/.test(text);

    if (white !== black) return white ? 'blanco' : 'negro';
  }

  return null;
}

export const priceText = value =>
  '$ ' + Number(value).toLocaleString('es-AR');