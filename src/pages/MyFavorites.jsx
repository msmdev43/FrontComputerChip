import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useCustomer } from '../context/CustomerContext';
import { FaArrowLeft } from 'react-icons/fa';
import usuarioService from '../services/usuarioService';
import ProductCard from '../components/ProductCard'; 
import '../styles/MyFavorites.css'; 

export default function MyFavorites() {
  const { isAuthenticated } = useCustomer();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAuthenticated) return;

    usuarioService.getFavoritos()
      .then(data => setFavorites(data))
      .catch(() => setError('No pudimos cargar tus favoritos. Intenta de nuevo.'))
      .finally(() => setLoading(false));
  }, [isAuthenticated]);

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  return (
    <section className="favorites-page">
      <div className="favorites-header">
       <Link to="/mi-cuenta" className="btn-back-circle" title="Volver a mi cuenta">
          <FaArrowLeft />
        </Link>
        <h1>Mis Favoritos ❤️</h1>
      </div>

      {loading && (
        <div className="favorites-loader">
          <p>Cargando tus productos favoritos...</p>
        </div>
      )}

      {error && <div className="favorites-error">{error}</div>}

      {!loading && !error && favorites.length === 0 && (
        <div className="favorites-empty">
          <h2>Aún no tienes favoritos</h2>
          <p>Haz clic en el corazón de los productos que te gusten para guardarlos aquí.</p>
          <Link to="/" className="btn-explore">Explorar productos</Link>
        </div>
      )}

      {!loading && !error && favorites.length > 0 && (
        <div className="favorites-grid">
          {favorites.map(producto => (
            <ProductCard key={producto.id} product={producto} />
          ))}
        </div>
      )}
    </section>
  );
}