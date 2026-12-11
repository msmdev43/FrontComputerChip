import { useEffect, useState } from 'react';
import { FiCheck, FiPlus } from 'react-icons/fi';
import { productoService } from '../../services/productoService';
import { getProductPricing } from '../../utils/productUtils';
import { builderProducts, priceText } from './builderCatalog';
import ShopDialog from '../ShopDialog';

export default function PartsPicker({ step, selected, onSelect, onClose }) {
  const [load, setLoad] = useState({ status: 'loading', items: [] });
  const [retry, setRetry] = useState(0);
  const [brand, setBrand] = useState('');
  useEffect(() => {
    let active = true;
    Promise.all(step.categoryIds.map(id => productoService.getByCategoria(id)))
      .then(batches => {
        if (active) setLoad({ status: 'ready', items: builderProducts(batches) });
      })
      .catch(() => {
        if (active) setLoad({ status: 'error', items: [] });
      });
    return () => { active = false; };
  }, [step, retry]);

  const brands = [...new Set(load.items.flatMap(item => item.marcas))].sort();
  return <ShopDialog title={step.label} onDismiss={onClose} className="build-picker">
    {load.status === 'loading' && <p role="status">Cargando productos…</p>}
    {load.status === 'error' && <div role="alert">No pudimos cargar los productos.
      <button className="build-text-button" onClick={() => { setLoad({ status: 'loading', items: [] }); setRetry(n => n + 1); }}>Reintentar</button>
    </div>}
    {brands.length > 0 && <label className="build-brand">Marca
      <select value={brand} onChange={event => setBrand(event.target.value)}>
        <option value="">Todas las marcas</option>
        {brands.map(name => <option key={name}>{name}</option>)}
      </select>
    </label>}
    {load.status === 'ready' && !load.items.length && <p>Todavía no hay productos en esta categoría.</p>}
    <div className="build-options">
      {load.items.filter(item => !brand || item.marcas.includes(brand)).map(item => {
        const picked = selected?.id === item.id;
        const price = getProductPricing(item);
        return <button key={item.id} type="button" className="build-option" aria-pressed={picked}
          disabled={!item.stock} onClick={() => onSelect(item)}>
          <img src={item.imagen} alt="" loading="lazy" />
          <span className="build-option__info">
            <strong>{item.nombre}</strong>
            <span>{price.hasOffer && <del>{priceText(price.originalPrice)} </del>}{priceText(price.price)}</span>
            {!item.stock && <small>Sin stock</small>}
          </span>
          {picked ? <FiCheck aria-hidden="true" /> : <FiPlus aria-hidden="true" />}
        </button>;
      })}
    </div>
  </ShopDialog>;
}
