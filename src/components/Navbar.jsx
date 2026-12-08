import { useCustomer } from '../context/CustomerContext';
// C:\xampp\htdocs\FrontComputerChip\src\components\Navbar.jsx
import { useState } from 'react';
import { Link, NavLink, useNavigate, useSearchParams } from 'react-router-dom';
import { useCart } from '../context/CartContext'; 
import logoAbierto from '../assets/LogoComputerChip.png'
import logoCerrado from '../assets/LogoComputerChipOjosCerrados.png'
import searchGato from '../assets/SearchGato.png'
import ingresarEmoji from '../assets/IngresarEmojiBlanco.png'
import carritoEmoji from '../assets/CarritoEmojiBlanco.png' 
import ThemeToggle from './ThemeToggle';
import SideMenu from './SideMenu'; 
import '../styles/components/Navbar.css'

function Navbar() {
  const navigate = useNavigate();
  const { isAuthenticated } = useCustomer();
  const [params] = useSearchParams();
  const submitSearch = (event) => {
    event.preventDefault();
    const query = new FormData(event.currentTarget).get('q').trim();
    navigate(query ? `/productos?${new URLSearchParams({ q: query })}` : '/productos');
    setIsMenuOpen(false);
  };
  const { getItemCount, openCart } = useCart(); 
  const itemCount = getItemCount();
  const [isMenuOpen, setIsMenuOpen] = useState(false); 

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
  const closeMenu = () => setIsMenuOpen(false);

  // Helper para clases activas
  const linkClass = ({ isActive }) => (isActive ? 'active' : '');

  return (
    <>
      <header className="cc-header">
        <div className="cc-header-top">
          <Link to="/" className="cc-logo-container">  
            <img src={logoAbierto} className="cc-logo cc-logo-open" alt="ComputerChip Logo" />
            <img src={logoCerrado} className="cc-logo cc-logo-closed" alt="ComputerChip Logo Hover" />
            <span className="cc-brand">COMPUTER CHIP</span>
          </Link>

          {/* Barra de búsqueda central */}
          <form className="cc-search-wrap" role="search" onSubmit={submitSearch}>
            <input key={params.get("q") || ""} name="q" type="search" defaultValue={params.get("q") || ""} aria-label="Buscar productos" placeholder="Buscar en ComputerChip..." className="cc-search-input" />
            <button type="submit" className="cc-search-btn" aria-label="Buscar">
              <img src={searchGato} className="cc-search-icon" alt="Buscar" />
            </button>
          </form>

          {/* Acciones de usuario */}
          <div className="cc-user-actions">
            <Link to={isAuthenticated ? "/mi-cuenta" : "/login"} aria-label={isAuthenticated ? "Mi cuenta" : "Ingresar"} className="cc-action">
              <img src={ingresarEmoji} className="cc-action-icon" alt="Ingresar" />
              <span>{isAuthenticated ? "Mi cuenta" : "Ingresar"}</span>
            </Link>
            
            <Link to="/carrito" className="cc-action cc-action-cart" aria-label={`Abrir carrito, ${itemCount} productos`}
              aria-haspopup="dialog" onClick={event => {
                if (event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
                  event.preventDefault(); openCart();
                }
              }}>
              <img src={carritoEmoji} className="cc-action-icon" alt="Carrito" />
              <span>Carrito</span>
              {itemCount > 0 && (
                <span className="cc-cart-badge">{itemCount}</span>
              )}
            </Link>
            
            <div className="cc-action cc-theme-wrap">
              <ThemeToggle />
            </div>
          </div>
        </div>

        <nav className="cc-header-bottom">
          <button className="cc-products-btn" onClick={toggleMenu} aria-expanded={isMenuOpen} aria-controls="category-menu">☰ Categorías</button>
          <ul className="cc-nav-links">
            <li><NavLink to="/" className={linkClass} end>Inicio</NavLink></li>
            <li><NavLink to="/productos" className={linkClass}>Productos</NavLink></li>
            <li><NavLink to="/ofertas" className={linkClass}>🔥 Ofertas</NavLink></li>
            <li><NavLink to="/armatupc" className={linkClass}>Armá tu PC</NavLink></li>
            <li><NavLink to="/contacto" className={linkClass}>Contacto</NavLink></li>
            <li><Link to="/productos?categoria=Computadoras">Computadoras</Link></li>
            <li><Link to="/productos?categoria=Placas de Video">Placas de Video</Link></li>
            <li><Link to="/productos?categoria=Gabinetes">Gabinetes</Link></li>
          </ul>
        </nav>
      </header>

      <SideMenu isOpen={isMenuOpen} onClose={closeMenu} />
    </>
  )
}

export default Navbar