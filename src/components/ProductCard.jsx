import { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatPrice } from '../config/currency';
import { normalizeProduct, getProductPricing } from '../utils/productUtils';
import { getProductUrl } from '../utils/slugUtils';
import FavoriteButton from './FavoriteButton';
import '../styles/components/ProductCard.css';

function CardImage({ src, name }) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [placeholderFailed, setPlaceholderFailed] = useState(false);
  if (placeholderFailed) return <span className="pc-image-unavailable">Imagen no disponible</span>;
  return <>
    {!loaded && <div className="pc-image-skeleton"><div className="pc-skeleton-shimmer" /></div>}
    <img src={failed ? '/images/product-placeholder.webp' : src} alt={name}
      className={`pc-image ${loaded ? 'pc-loaded' : 'pc-loading'}`} loading="lazy" width="300" height="225"
      onLoad={() => setLoaded(true)} onError={() => {
        if (failed) setPlaceholderFailed(true); else { setFailed(true); setLoaded(false); }
      }} />
  </>;
}

export default function ProductCard({ product, onViewDetails, knownFavorite, onFavoriteChange }) {
  const item = normalizeProduct(product);
  const { hasOffer, price, originalPrice, savings, discountPercent } = getProductPricing(item);

  const openProduct = event => {
    if (onViewDetails && event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
      event.preventDefault();
      onViewDetails(item.id);
    }
  };

  return (
    <article className="pc-card pc-clickable">
      <div className="pc-image-container">
        <CardImage key={item.imagen} src={item.imagen} name={item.nombre} />
        {hasOffer && <span className="pc-discount-badge">−{discountPercent}%</span>}
        <div className="pc-favorite-wrapper">
          <FavoriteButton productoId={item.id} knownFavorite={knownFavorite} onChange={onFavoriteChange} />
        </div>
      </div>
      <div className="pc-info">
        <div className="pc-meta">
          <span className="pc-brand">{item.marca || 'ComputerChip'}</span>
          {item.categoria && <span className="pc-category-tag">{item.categoria}</span>}
        </div>
        <h3 className="pc-name">
          <Link to={getProductUrl(item)} onClick={openProduct}>{item.nombre}</Link>
        </h3>
        <div className="pc-prices">
          <strong className="pc-discounted-price">{formatPrice(price)}</strong>
          {hasOffer && <del className="pc-original-price">{formatPrice(originalPrice)}</del>}
        </div>
        {hasOffer && <p className="pc-savings-text">Ahorrás {formatPrice(savings)}</p>}
        <div className="pc-footer">
          <span className={`pc-stock ${item.stock > 0 ? 'pc-stock--available' : ''}`}>
            {item.stock > 0 ? 'Disponible' : 'Sin stock'}
          </span>
          <span className="pc-hint" aria-hidden="true">Ver producto →</span>
        </div>
      </div>
    </article>
  );
}
