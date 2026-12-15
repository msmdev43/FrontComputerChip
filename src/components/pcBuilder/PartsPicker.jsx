
import { useEffect, useState } from 'react';
import { FiCheck, FiPlus } from 'react-icons/fi';

import { productoService } from '../../services/productoService';
import { getProductPricing, normalizeText } from '../../utils/productUtils';

import { coversLoad } from './power';
import { builderProducts, priceText } from './builderCatalog';
import ShopDialog from '../ShopDialog';

const PLATFORMS = ['AMD', 'INTEL'];

const productMatchesPlatform = (product, platform) => {
  if (!platform) return true;

  const brands = Array.isArray(product?.marcas)
    ? product.marcas
    : [];

  return brands.some(brand =>
    normalizeText(brand).includes(normalizeText(platform))
  );
};

export default function PartsPicker({
  step,
  power,
  selected,
  platform,
  onSelect,
  onSelectPlatform,
  onClose
}) {
  const [load, setLoad] = useState({
    status: 'loading',
    items: []
  });

  const [retry, setRetry] = useState(0);
  const [brand, setBrand] = useState('');

  useEffect(() => {
    if (step.id === 'plataforma') {
      return;
    }

    let active = true;

    Promise.all(
      step.categoryIds.map(id => productoService.getByCategoria(id))
    )
      .then(batches => {
        if (active) {
          setLoad({
            status: 'ready',
            items: builderProducts(batches)
          });
        }
      })
      .catch(() => {
        if (active) {
          setLoad({ status: 'error', items: [] });
        }
      });

    return () => {
      active = false;
    };
  }, [step, retry]);

  // La plataforma es una selección, no una categoría de productos.
  
  if (step.id === 'plataforma') {
    return (
      <ShopDialog
        title="Elegí tu plataforma"
        onDismiss={onClose}
        className="build-picker"
      >
        <p>Seleccioná la marca de procesador que tendrá tu PC.</p>

        <div className="build-platform-grid">
          {PLATFORMS.map(value => {
            const picked = selected === value;

            return (
              <button
                key={value}
                type="button"
                className={
                  'build-platform-card' + (picked ? ' is-selected' : '')
                }
                aria-pressed={picked}
                onClick={() => onSelectPlatform(value)}
              >
                <img
                  src={`/armador/${value === 'AMD' ? 'amd_logo.png' : 'intel_logo.png'}`}
                  alt={`Logo ${value}`}
                />

                {picked && (
                  <span className="build-platform-check">
                    <FiCheck aria-hidden="true" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </ShopDialog>
    );
  }

  const isSupply = step.id === 'fuente';
  const eligible = isSupply
    ? load.items.filter(item => coversLoad(item, power.watts))
    : load.items;

  const brands = [
    ...new Set(eligible.flatMap(item => item.marcas || []))
  ].sort();

  const requiresPlatform = ['motherboard', 'procesador'].includes(step.id);

  const filteredItems = eligible.filter(item => {
    const matchesBrand = !brand || item.marcas?.includes(brand);

    const matchesPlatform =
      !requiresPlatform ||
      !platform ||
      productMatchesPlatform(item, platform);

    return matchesBrand && matchesPlatform;
  });

  return (
    <ShopDialog
      title={step.label}
      onDismiss={onClose}
      className="build-picker"
    >
      {isSupply && (
        <p>Consumo {power.missing ? 'parcial' : 'estimado'}: <strong>{power.watts} W</strong>.
          {' '}Solo se muestran fuentes con potencia informada que cubren ese valor.
          {power.missing > 0 && ' Faltan datos de consumo. Verificá la potencia antes de comprar.'}
        </p>
      )}

      {requiresPlatform && !platform && (
        <p role="alert">
          Primero tenés que seleccionar una plataforma AMD o INTEL.
        </p>
      )}

      {requiresPlatform && platform && (
        <p className="build-platform-current">
          Plataforma seleccionada: <strong>{platform}</strong>
        </p>
      )}

      {load.status === 'loading' && (
        <p role="status">Cargando productos…</p>
      )}

      {load.status === 'error' && (
        <div role="alert">
          No pudimos cargar los productos.

          <button
            className="build-text-button"
            onClick={() => {
              setLoad({ status: 'loading', items: [] });
              setRetry(n => n + 1);
            }}
          >
            Reintentar
          </button>
        </div>
      )}

      {brands.length > 0 && (
        <label className="build-brand">
          Marca

          <select
            value={brand}
            onChange={event => setBrand(event.target.value)}
          >
            <option value="">Todas las marcas</option>

            {brands.map(name => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>
      )}

      {load.status === 'ready' && !filteredItems.length && (
        <p>
          {isSupply && !eligible.length
            ? 'No hay fuentes con potencia informada suficiente para este armado.'
            : requiresPlatform && !platform
            ? 'Seleccioná una plataforma para ver los productos compatibles.'
            : 'No hay productos disponibles para esta selección.'}
        </p>
      )}

      <div className="build-options">
        {filteredItems.map(item => {
          const picked = selected?.id === item.id;
          const price = getProductPricing(item);

          return (
            <button
              key={item.id}
              type="button"
              className="build-option"
              aria-pressed={picked}
              disabled={!item.stock}
              onClick={() => onSelect(item)}
            >
              <img src={item.imagen} alt="" loading="lazy" />

              <span className="build-option__info">
                <strong>{item.nombre}</strong>

                <span>
                  {price.hasOffer && (
                    <del>{priceText(price.originalPrice)} </del>
                  )}

                  {priceText(price.price)}
                </span>

                {isSupply
                  ? <small>Potencia · {item.potenciaWatts} W</small>
                  : item.consumoWatts != null && <small>Consumo · {item.consumoWatts} W</small>}
                {!item.stock && <small>Sin stock</small>}
              </span>

              {picked
                ? <FiCheck aria-hidden="true" />
                : <FiPlus aria-hidden="true" />
              }
            </button>
          );
        })}
      </div>
    </ShopDialog>
  );
}