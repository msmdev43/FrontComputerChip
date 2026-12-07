import { useEffect, useRef, useState } from 'react';
import { FiHeart } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import { useCustomer } from '../context/CustomerContext';
import usuarioService from '../services/usuarioService';
import '../styles/components/FavoriteButton.css';

export default function FavoriteButton(props) {
  const { user, isAuthenticated } = useCustomer();
  return <ProductHeart key={`${user?.id}:${props.productoId}`} {...props}
    userId={user?.id} isAuthenticated={isAuthenticated} />;
}

function ProductHeart({ productoId, knownFavorite, onChange, userId, isAuthenticated }) {
  const navigate = useNavigate();
  const [favorite, setFavorite] = useState(knownFavorite ?? false);
  const [pending, setPending] = useState(false);
  const [animate, setAnimate] = useState(false);
  const [error, setError] = useState('');
  const busy = useRef(false);

  useEffect(() => {
    if (!isAuthenticated || !productoId) return;
    let acceptCheck = true;
    const sync = ({ detail }) => {
      if (detail.userId === userId && detail.productoId === productoId) {
        acceptCheck = false;
        setFavorite(detail.favorite);
      }
    };
    window.addEventListener('product-favorite-change', sync);
    if (knownFavorite === undefined) {
      usuarioService.checkFavorito(productoId).then(data => {
        if (acceptCheck) setFavorite(data.isFavorito);
      }).catch(() => {});
    }
    return () => {
      acceptCheck = false;
      window.removeEventListener('product-favorite-change', sync);
    };
  }, [isAuthenticated, userId, productoId, knownFavorite]);

  useEffect(() => {
    if (!animate) return;
    const timer = setTimeout(() => setAnimate(false), 600);
    return () => clearTimeout(timer);
  }, [animate]);

  const toggle = async () => {
    if (!isAuthenticated) { navigate('/login'); return; }
    if (busy.current) return;
    busy.current = true;
    setPending(true);
    setError('');
    try {
      const { isFavorito } = await usuarioService.toggleFavorito(productoId);
      window.dispatchEvent(new CustomEvent('product-favorite-change', {
        detail: { userId, productoId, favorite: isFavorito },
      }));
      setAnimate(isFavorito);
      onChange?.(productoId, isFavorito);
    } catch {
      setError('No pudimos actualizar el favorito. Intentá de nuevo.');
    } finally {
      busy.current = false;
      setPending(false);
    }
  };

  const label = favorite ? 'Quitar de favoritos' : 'Agregar a favoritos';
  return (
    <div className={`favorite-btn-wrapper ${animate ? 'animate-burst' : ''}`}>
      <button type="button" onClick={toggle} disabled={pending} aria-pressed={favorite}
        className={`btn-favorite ${favorite ? 'is-active' : ''}`} aria-label={label} title={label}>
        <FiHeart className="main-heart" fill={favorite ? 'currentColor' : 'none'} aria-hidden="true" />
      </button>
      {error && <span role="alert" className="favorite-error">{error}</span>}
      {animate && <span className="heart-particles" aria-hidden="true">
        {[1, 2, 3, 4, 5, 6].map(n => <FiHeart key={n} fill="currentColor" className={`particle p${n}`} />)}
      </span>}
    </div>
  );
}
