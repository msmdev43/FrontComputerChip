import { useEffect, useState } from 'react';
import { FaHeart, FaRegHeart } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { useCustomer } from '../context/CustomerContext'; 
import usuarioService from '../services/usuarioService';
import '../styles/components/FavoriteButton.css';

export default function FavoriteButton({ productoId }) {
  const { isAuthenticated } = useCustomer();
  const navigate = useNavigate();
  
  const [isFavorite, setIsFavorite] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false); 

  useEffect(() => {
    if (isAuthenticated && productoId) {
      usuarioService.checkFavorito(productoId)
        .then(res => setIsFavorite(res.isFavorito))
        .catch(() => {}); 
    }
  }, [productoId, isAuthenticated]);

  const handleToggle = async (e) => {
    e.preventDefault(); 
    e.stopPropagation();

    if (!isAuthenticated) {
      
      navigate('/login');
      return;
    }

    setIsLoading(true);
    setIsAnimating(false); 
    try {
      const res = await usuarioService.toggleFavorito(productoId);
      
      const nuevoEstado = res.isFavorito; 

       setIsFavorite(res.isFavorito);
      setIsAnimating(true);

      setTimeout(() => setIsAnimating(false), 850);
      
    } catch (error) {
      console.error("Error al cambiar favorito:", error);
    } finally {
      setIsLoading(false);
    }
  };

 return (
    <div className={`favorite-btn-wrapper ${isAnimating ? 'animate-burst' : ''}`}>
      <button 
        onClick={handleToggle} 
        disabled={isLoading}
        className={`btn-favorite ${isFavorite ? 'is-active' : ''}`}
        title={isFavorite ? "Quitar de favoritos" : "Agregar a favoritos"}
      >
        {isFavorite 
          ? <FaHeart className="main-heart" color="#ef4444" /> 
          : <FaRegHeart className="main-heart" />
        }
      </button>

      {isAnimating && (
        <div className="heart-particles">
          <FaHeart className="particle p1" />
          <FaHeart className="particle p2" />
          <FaHeart className="particle p3" />
          <FaHeart className="particle p4" />
          <FaHeart className="particle p5" />
          <FaHeart className="particle p6" />
        </div>
      )}
    </div>
  );
}