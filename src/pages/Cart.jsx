import ShippingQuote from '../components/ShippingQuote';
import { getQuantityLimit } from '../utils/productUtils';
// C:\xampp\htdocs\FrontComputerChip\src\pages\Cart.jsx
import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import carritoBlanco from '../assets/CarritoEmojiBlanco.png';
import carritoNegro from '../assets/CarritoEmojiNegro.png';
import '../styles/Cart.css';
import { formatPrice } from '../config/currency';

function Cart() {
  const { 
    cartItems, 
    removeFromCart, 
    updateQuantity, 
    clearCart,
    getCartTotal 
  } = useCart();

  const [shippingCost, setShippingCost] = useState(null);
  const [currentTheme, setCurrentTheme] = useState('light');

  // Detectar el tema actual
  useEffect(() => {
    const checkTheme = () => {
      const theme = document.documentElement.getAttribute('data-theme');
      setCurrentTheme(theme === 'dark' ? 'dark' : 'light');
    };

    // Verificar al cargar
    checkTheme();

    // Observar cambios en el atributo data-theme
    const observer = new MutationObserver(checkTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme']
    });

    return () => observer.disconnect();
  }, []);

  const { subtotal, envio, total } = getCartTotal(shippingCost);

  // Elegir la imagen según el tema
  const carritoIcon = currentTheme === 'dark' ? carritoBlanco : carritoNegro;

  // Componente para manejar imágenes con fallback
  const ProductImage = ({ src, alt }) => {
    const [imgSrc, setImgSrc] = useState(src || '/images/product-placeholder.webp');

    useEffect(() => {
      setImgSrc(src || '/images/product-placeholder.webp');
    }, [src]);

    return (
      <img
        src={imgSrc}
        alt={alt}
        onError={() => {
          setImgSrc('/images/product-placeholder.webp');
        }}
      />
    );
  };

  if (cartItems.length === 0) {
    return (
      <>
        <div className="cart-wrapper">
          <div className="cart-empty">
            <img 
              src={carritoIcon} 
              alt="Carrito vacío" 
              className="cart-empty-icon-img"
            />
            <h2>Tu carrito está vacío</h2>
            <p>Parece que aún no has agregado productos a tu carrito.</p>
            <Link to="/productos" className="btn-continuar-comprando">
              Explorar Productos
            </Link>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="cart-wrapper">
        <div className="cart-container">
          <h1 className="cart-title">Mi Carrito</h1>
          
          <div className="cart-grid">
            {/* Lista de productos */}
            <div className="cart-items">
              {cartItems.map((item) => (
                <div key={item.id} className="cart-item">
                  <div className="cart-item-image">
                    <ProductImage 
                      src={item.imagen} 
                      alt={item.nombre} 
                    />
                  </div>
                  
                  <div className="cart-item-info">
                    <div className="cart-item-brand">{item.marca}</div>
                    <h3 className="cart-item-name">{item.nombre}</h3>
                    
                    <div className="cart-item-prices">
                      {item.oferta ? (
                        <>
                          <span className="cart-item-original">{formatPrice(item.oferta.precioOriginal)}</span>
                          <span className="cart-item-discounted">{formatPrice(item.oferta.precioOferta)}</span>
                        </>
                      ) : (
                        <span className="cart-item-discounted">{formatPrice(item.precio)}</span>
                      )}
                    </div>
                  </div>

                  <div className="cart-item-actions">
                    <div className="cart-item-quantity">
                      <button 
                        onClick={() => updateQuantity(item.id, item.cantidad - 1)}
                        disabled={item.cantidad <= 1}
                        aria-label="Reducir cantidad"
                      >
                        −
                      </button>
                      <span>{item.cantidad}</span>
                      <button 
                        onClick={() => updateQuantity(item.id, item.cantidad + 1)}
                        disabled={item.cantidad >= getQuantityLimit(item)}
                        aria-label="Aumentar cantidad"
                      >
                        +
                      </button>
                    </div>
                    
                    <div className="cart-item-subtotal">
                      {formatPrice(
                        (item.oferta ? item.oferta.precioOferta : item.precio) * item.cantidad
                      )}
                    </div>

                    <button 
                      className="cart-item-remove"
                      onClick={() => removeFromCart(item.id)}
                      aria-label="Eliminar producto"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Resumen del pedido */}
            <div className="cart-summary">
              <h3>Resumen del Pedido</h3>
              
              <div className="summary-row">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              
              <div className="summary-row">
                <span>Envío estimado</span>
                <span>{envio === null ? 'A calcular' : envio === 0 ? 'Gratis' : formatPrice(envio)}</span>
              </div>
              
              <ShippingQuote onQuote={setShippingCost} />
              <p className="cart-estimate-note">Los precios y la disponibilidad se confirman al habilitar la compra.</p>

              <div className="summary-total">
                <span>{total === null ? "Subtotal sin envío" : "Total estimado"}</span>
                <span>{formatPrice(total ?? subtotal)}</span>
              </div>

              <div className="summary-actions">
                <Link className="btn-checkout" to="/checkout" style={{ textAlign: 'center', textDecoration: 'none' }}>
                  Preparar pedido
                </Link>
                <p id="checkout-status">Revisá tus datos y la entrega. Los productos están sujetos a disponibilidad del proveedor.</p>
                <button className="btn-clear-cart" onClick={clearCart}>
                  Vaciar Carrito
                </button>
                <Link to="/productos" className="btn-continuar-comprando-summary">
                  Continuar Comprando
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Cart;
