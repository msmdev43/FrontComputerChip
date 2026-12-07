import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { productoService } from '../services/productoService';
import { useCart } from '../context/CartContext';
import ShareModal from '../components/ShareModal';
import '../styles/ProductDetail.css';
import { createSlug } from '../utils/slugUtils';
import { formatPrice } from '../config/currency';
import { normalizeProduct, getProductPricing, getQuantityLimit } from '../utils/productUtils';
import ShopDialog from '../components/ShopDialog';
import { FiChevronLeft, FiChevronRight, FiMaximize2 } from 'react-icons/fi';
import FavoriteButton from '../components/FavoriteButton';

function ProductDetail() {
  const { id, slug } = useParams();
  return <ProductPage key={`${id}:${slug || ''}`} id={id} slug={slug} />;
}

function ProductPage({ id, slug }) {
  const navigate = useNavigate();
  const { addToCart, cartItems } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeImage, setActiveImage] = useState(0);
  const [photoOpen, setPhotoOpen] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('especificaciones');
  const [openQuestion, setOpenQuestion] = useState(null);
  const [copied, setCopied] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [relatedProducts, setRelatedProducts] = useState([]);

  useEffect(() => {
    let active = true;

    async function loadProduct() {
      try {
        const data = await productoService.getById(id);
        if (!active) return;
        if (!data) {
          setError('Producto no encontrado');
          return;
        }
        const expectedSlug = createSlug(data.nombre);
        if (slug && slug !== expectedSlug) {
          navigate(`/productos/${expectedSlug}/${id}`, { replace: true });
          return;
        }
        setProduct(normalizeProduct(data));
      } catch (err) {
        if (active) setError(err.response?.data?.Error || 'Error al cargar el producto');
        return;
      } finally {
        if (active) setLoading(false);
      }

      try {
        const related = await productoService.getRelated(id);
        if (active) setRelatedProducts((related || []).filter(p => !p.deletedAt).map(normalizeProduct));
      } catch (err) {
        if (active) console.warn('No se pudieron cargar productos relacionados:', err);
      }
    }

    loadProduct();
    return () => { active = false; };
  }, [id, slug, navigate]);

  // ===== HELPERS =====
  // ===== HANDLERS =====
  const cartQuantity = cartItems.find(item => String(item.id) === String(product?.id))?.cantidad || 0;
  const remainingStock = Math.max(0, getQuantityLimit(product) - cartQuantity);
  const MAX_QUANTITY = Math.min(10, remainingStock);
  const selectedQuantity = Math.min(quantity, MAX_QUANTITY);

  const handleAddToCart = (openDrawer = true) => {
    if (!product || selectedQuantity < 1) return false;
    if (!addToCart(product, selectedQuantity, { openDrawer })) return false;
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 3000);
    return true;
  };
  const handleBuyNow = () => {
    if (handleAddToCart(false)) navigate('/carrito');
  };
  const changeQuantity = delta => {
    if (MAX_QUANTITY < 1) return;
    setQuantity(Math.max(1, Math.min(MAX_QUANTITY, selectedQuantity + delta)));
    setAddedToCart(false);
  };

  const handleShare = () => {
    setIsShareModalOpen(true);
  };

  const closeShareModal = () => {
    setIsShareModalOpen(false);
  };

  const handleCopyLink = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch (error) {
      console.error('Error al copiar:', error);
    }
  };

  // ✅ Navegar a un producto relacionado (funciona con id numérico o string)
  const handleRelatedClick = (relProduct) => {
    if (!relProduct) return;
    // ✅ Acepta id o _id según el backend
    const relId = relProduct.id ?? relProduct._id;
    if (relId === undefined || relId === null) {
      console.warn('Producto relacionado sin id:', relProduct);
      return;
    }
    const relSlug = createSlug(relProduct.nombre);
    navigate(`/productos/${relSlug}/${relId}`);
  };

  // ===== RENDER: LOADING =====
  if (loading) {
    return (
      <div className="detail-wrapper">
        <div className="detail-loading-container">
          <div className="detail-loading-spinner"></div>
          <p>Cargando producto...</p>
        </div>
      </div>
    );
  }

  // ===== RENDER: ERROR =====
  if (error || !product) {
    return (
      <div className="detail-wrapper">
        <div className="detail-not-found">
          <h2>⚠️ {error || 'No encontramos este producto'}</h2>
          <p>Puede que ya no esté disponible o el enlace sea incorrecto.</p>
          <Link to="/productos" className="detail-back-to-products">
            Volver a productos
          </Link>
        </div>
      </div>
    );
  }

  // ===== RENDER: PRODUCT =====
  const {
    nombre,
    garantia,
    stock,
    envioGratis,
    codigoSerie,
    marca,
    categoria,
    imagenes = [],
    especificaciones = [],
    atributos = [],
    preguntas = []
  } = product;

  const { hasOffer, originalPrice, price: discountedPrice, savings, discountPercent } = getProductPricing(product);

  const inStock = stock > 0;
  const brandName = marca?.nombre || marca || 'N/A';
  const categoryName = categoria?.nombre || categoria || 'N/A';

  const sortedImages = [...imagenes].sort((a, b) => (a.orden || 0) - (b.orden || 0));
  const placeholder = '/images/product-placeholder.webp';
  const mainImage = sortedImages[activeImage]?.url || product.imagen || placeholder;
  const canEnlarge = mainImage !== placeholder;
  const movePhoto = step => setActiveImage(index => (index + step + sortedImages.length) % sortedImages.length);
  const imageFallback = event => {
    if (event.currentTarget.getAttribute('src') !== placeholder) event.currentTarget.src = placeholder;
  };

  return (
    <div className="detail-wrapper">
      <section className="detail-page">
        <div className="detail-container">
          {/* Breadcrumb con compartir y copiar */}
          <div className="detail-breadcrumb-wrapper">
            <nav className="detail-breadcrumb">
              <Link to="/productos">Productos</Link>
              <span className="detail-breadcrumb-sep">/</span>
              <span>{categoryName}</span>
              <span className="detail-breadcrumb-sep">/</span>
              <span className="detail-breadcrumb-current">{nombre}</span>
            </nav>

            <div className="detail-share-actions">
              <button className="detail-share-btn" onClick={handleShare} title="Compartir">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="18" cy="5" r="3"/>
                  <circle cx="6" cy="12" r="3"/>
                  <circle cx="18" cy="19" r="3"/>
                  <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/>
                  <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
                </svg>
                Compartir
              </button>
              <button className={`detail-copy-btn ${copied ? 'copied' : ''}`} onClick={handleCopyLink} title="Copiar enlace">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                </svg>
                {copied ? '¡Copiado!' : 'Copiar enlace'}
              </button>
            </div>
          </div>

          <div className="detail-main">
            {/* Galería de imágenes */}
            <div className="detail-gallery">
              <div className="detail-gallery-main">
                {discountPercent > 0 && (
                  <div className="detail-discount-badge">-{discountPercent}%</div>
                )}
                <img src={mainImage} alt={nombre} onError={imageFallback} />
                {canEnlarge && <button type="button" className="detail-enlarge" aria-haspopup="dialog"
                  aria-label={`Ampliar imagen de ${nombre}`} onClick={() => setPhotoOpen(true)}>
                  <span><FiMaximize2 aria-hidden="true" /> Ampliar</span>
                </button>}
              </div>

              {sortedImages.length > 1 && (
                <div className="detail-gallery-thumbnails">
                  {sortedImages.map((img, index) => (
                    <button
                      key={img.id || index}
                      className={`detail-gallery-thumb ${index === activeImage ? 'active' : ''}`}
                      onClick={() => setActiveImage(index)}
                    >
                      <img
                        src={img.url}
                        alt={`${nombre} - vista ${index + 1}`}
                        onError={(e) => { e.target.src = '/images/product-placeholder.webp'; }}
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Información del producto */}
            <div className="detail-info">
              <div className="detail-brand">{brandName}</div>
              <h1 className="detail-name">{nombre}</h1>

              <div className="detail-categories">
                <span className="detail-category-tag">{categoryName}</span>
              </div>

              {/* Precios */}
              <div className="detail-prices">
                {hasOffer && originalPrice > discountedPrice && (
                  <span className="detail-original-price">{formatPrice(originalPrice)}</span>
                )}
                <div className="detail-price-row">
                  <span className="detail-discounted-price">{formatPrice(discountedPrice)}</span>
                  {savings > 0 && (
                    <span className="detail-savings-tag">Ahorras {formatPrice(savings)}</span>
                  )}
                </div>
              </div>

              {/* Perks */}
              <ul className="detail-perks">
                <li className={inStock ? 'detail-in-stock' : 'detail-no-stock'}>
                  {inStock ? (product.stockQuantified ? `✅ En stock (${stock} unidades)` : '✅ Disponible') : '❌ Sin stock'}
                </li>
                {envioGratis === 1 && <li>🚚 Envío gratis</li>}
                {garantia && <li>🛡️ Garantía: {garantia}</li>}
              </ul>

              {/* Acciones */}
              <p className="detail-supplier-note">Sujeto a disponibilidad del proveedor. Confirmamos disponibilidad y plazo de preparación antes de solicitar el pago.</p>
              <div className="detail-actions-container">
                {inStock && (
                  <div className="detail-action-row">
                    <div className="detail-quantity-selector" role="group" aria-label="Cantidad de unidades">
                      <span className="detail-quantity-label">Cantidad</span>
                      <div className="detail-quantity-controls">
                        <button aria-label="Reducir cantidad" onClick={() => changeQuantity(-1)} disabled={!inStock || selectedQuantity <= 1}>−</button>
                        <span className="detail-quantity-value">{selectedQuantity || 0}</span>
                        <button aria-label="Aumentar cantidad" onClick={() => changeQuantity(1)} disabled={!inStock || selectedQuantity >= MAX_QUANTITY}>+</button>
                      </div>
                    </div>
                    <button
                      className={`detail-add-to-cart-btn ${addedToCart ? 'added' : ''}`}
                      onClick={() => handleAddToCart()}
                      disabled={!inStock || remainingStock < 1}
                    >
                      {addedToCart ? '✅ AGREGADO' : (remainingStock < 1 ? 'STOCK EN TU CARRITO' : 'AGREGAR AL CARRITO')}
                    </button>
                    <div className="detail-favorite-wrapper">
                      <FavoriteButton productoId={product.id || id} />
                    </div>
                  </div>
                )}

                <button
                  className="detail-buy-now-btn"
                  onClick={handleBuyNow}
                  disabled={!inStock || remainingStock < 1}
                >
                  COMPRAR
                </button>
              </div>

              {inStock && remainingStock === 0 && <p role="status">Ya tenés todas las unidades disponibles en tu carrito. <Link to="/carrito">Ver carrito</Link></p>}
              {/* SKU */}
              {codigoSerie && (
                <div className="detail-sku-container">
                  <span className="detail-sku">SKU: {codigoSerie}</span>
                </div>
              )}
            </div>
          </div>

          {/* Tabs */}
          {(especificaciones.length > 0 || atributos.length > 0 || preguntas.length > 0) && (
            <div className="detail-tabs">
              <div className="detail-tabs-header">
                {especificaciones.length > 0 && (
                  <button
                    className={activeTab === 'especificaciones' ? 'active' : ''}
                    onClick={() => setActiveTab('especificaciones')}
                  >
                    Especificaciones
                  </button>
                )}
                {atributos.length > 0 && (
                  <button
                    className={activeTab === 'atributos' ? 'active' : ''}
                    onClick={() => setActiveTab('atributos')}
                  >
                    Características
                  </button>
                )}
                {preguntas.length > 0 && (
                  <button
                    className={activeTab === 'preguntas' ? 'active' : ''}
                    onClick={() => setActiveTab('preguntas')}
                  >
                    Preguntas frecuentes
                  </button>
                )}
              </div>

              <div className="detail-tabs-content">
                {activeTab === 'especificaciones' && especificaciones.length > 0 && (
                  <dl className="detail-specs-list">
                    {especificaciones.map((spec, i) => (
                      <div className="detail-specs-row" key={i}>
                        <dt>{spec.titulo || spec.nombre || `Especificación ${i + 1}`}</dt>
                        <dd>{spec.descripcion || spec.valor || 'N/A'}</dd>
                      </div>
                    ))}
                  </dl>
                )}

                {activeTab === 'atributos' && atributos.length > 0 && (
                  <table className="detail-attributes-table">
                    <tbody>
                      {atributos.map((attr, i) => (
                        <tr key={i}>
                          <th>{attr.nombre || `Atributo ${i + 1}`}</th>
                          <td>{attr.valor || 'N/A'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                {activeTab === 'preguntas' && preguntas.length > 0 && (
                  <div className="detail-faq-list">
                    {preguntas.map((q, i) => (
                      <div className="detail-faq-item" key={i}>
                        <button
                          className="detail-faq-question"
                          onClick={() => setOpenQuestion(openQuestion === i ? null : i)}
                        >
                          {q.pregunta || q.textoPregunta || `Pregunta ${i + 1}`}
                          <span className="detail-faq-toggle">{openQuestion === i ? '−' : '+'}</span>
                        </button>
                        {openQuestion === i && (
                          <p className="detail-faq-answer">
                            {q.respuesta || q.textoRespuesta || 'Sin respuesta disponible'}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Productos relacionados */}
          {relatedProducts.length > 0 && (
            <div className="detail-related-products">
              <h3>Productos relacionados</h3>
              <div className="detail-related-grid">
                {relatedProducts.slice(0, 4).map((relProduct) => {
                  const relId = relProduct.id ?? relProduct._id;
                  return (
                    <div
                      key={relId}
                      className="detail-related-card"
                      onClick={() => handleRelatedClick(relProduct)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleRelatedClick(relProduct);
                        }
                      }}
                      style={{ cursor: 'pointer' }}
                    >
                      <img
                        src={relProduct.imagenes?.[0]?.url || '/images/product-placeholder.webp'}
                        alt={relProduct.nombre}
                        onError={(e) => { e.target.src = '/images/product-placeholder.webp'; }}
                      />
                      <span className="detail-related-name">{relProduct.nombre}</span>
                      <span className="detail-related-price">{formatPrice(getProductPricing(relProduct).price)}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      {photoOpen && canEnlarge && <ShopDialog title={nombre} className="photo-dialog"
        onDismiss={() => setPhotoOpen(false)} onKeyDown={event => {
          if (sortedImages.length < 2 || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
          event.preventDefault();
          movePhoto(event.key === 'ArrowLeft' ? -1 : 1);
        }}>
        <img className="photo-dialog__image" src={mainImage} alt={`${nombre}, vista ${activeImage + 1}`} onError={imageFallback} />
        {sortedImages.length > 1 && <div className="photo-controls">
          <button type="button" onClick={() => movePhoto(-1)} aria-label="Imagen anterior"><FiChevronLeft /></button>
          <span aria-live="polite">{activeImage + 1} de {sortedImages.length}</span>
          <button type="button" onClick={() => movePhoto(1)} aria-label="Imagen siguiente"><FiChevronRight /></button>
        </div>}
      </ShopDialog>}

      {/* Share Modal */}
      <ShareModal
        isOpen={isShareModalOpen}
        onClose={closeShareModal}
        productName={nombre}
        productUrl={window.location.href}
      />
    </div>
  );
}

export default ProductDetail;
