// La potencia de salida de la fuente no forma parte de la carga.
export function powerSummary(selection) {
  let watts = 0;
  let missing = 0;
  for (const [family, product] of Object.entries(selection)) {
    if (!product || family === 'fuente' || family === 'plataforma') continue;
    const value = product.consumoWatts;
    if (Number.isInteger(value) && value >= 0) watts += value;
    else missing++;
  }
  const insufficient = !!selection.fuente && !coversLoad(selection.fuente, watts);
  return { watts, missing, insufficient };
}

export function coversLoad(source, watts) {
  const capacity = source.potenciaWatts;
  return Number.isInteger(capacity) && capacity > 0 && capacity >= watts;
}
