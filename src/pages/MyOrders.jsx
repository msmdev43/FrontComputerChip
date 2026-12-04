import { useEffect, useRef, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useCustomer } from '../context/CustomerContext';
import { customerOrdersService } from '../services/customerOrdersService';
import { apiError } from '../utils/apiError';
import { featureFlags } from '../config/featureFlags';
import { formatPrice } from '../config/currency';
import { orderStatus } from '../utils/orderUtils';
import '../styles/Checkout.css';
export default function MyOrders() {
  const { user, isAuthenticated } = useCustomer();
  const [orders,setOrders] = useState([]), [detail,setDetail] = useState(null);
  const [loading,setLoading] = useState(featureFlags.customerOrders), [detailLoading,setDetailLoading] = useState(false);
  const [error,setError] = useState(''), [attempt,setAttempt] = useState(0);
  const request = useRef(0);
  useEffect(() => {
    let active = true;
    if (!isAuthenticated || !featureFlags.customerOrders) return;
    customerOrdersService.list(user?.id).then(data => {
      if (!Array.isArray(data)) throw new Error('Formato inválido');
      if (active) setOrders(data);
    }).catch(err => { if (active) setError(apiError(err, 'No pudimos cargar tus pedidos. Intentá nuevamente.')); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; request.current += 1; };
  },[isAuthenticated,user?.id,attempt]);
  const open = async id => {
    const current = ++request.current; setDetailLoading(true); setError(''); setDetail(null);
    try { const data = await customerOrdersService.detail(id); if (current === request.current) setDetail(data); }
    catch (err) { if (current === request.current) setError(apiError(err, 'No pudimos consultar el detalle del pedido.')); }
    finally { if (current === request.current) setDetailLoading(false); }
  };
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <section className="cc-checkout"><Link to="/mi-cuenta">← Mi cuenta</Link><span className="cc-checkout-kicker">TUS COMPRAS</span><h1>Mis pedidos</h1><p>Consultá la preparación de tu pedido y el estado del pago.</p>
    {!featureFlags.customerOrders ? <div className="cc-checkout-card"><h2>El seguimiento estará disponible próximamente</h2><p>Cuando se habiliten las compras, vas a encontrar acá tus pedidos y su detalle.</p><Link className="cc-shop-button" to="/productos">Explorar productos</Link></div> : <>
      {loading && <p role="status">Buscando tus pedidos…</p>}{error && <p className="cc-shop-error" role="alert">{error} <button onClick={() => { setLoading(true); setError(''); setAttempt(value => value+1); }}>Reintentar</button></p>}
      {!loading && !error && !orders.length && <div className="cc-checkout-card"><h2>Todavía no tenés pedidos</h2><Link to="/productos">Ver productos</Link></div>}
      <div className="cc-checkout-grid"><div>{orders.map(order => <article className="cc-checkout-card" key={order.id}><h2>Pedido {order.numero || `#${order.id}`}</h2><p>Pedido: <strong>{orderStatus(order.estadoPedido || order.estado)}</strong><br />Pago: <strong>{orderStatus(order.estadoPago || 'Pendiente de información')}</strong></p><p>{formatPrice(order.total)}</p><button className="cc-shop-secondary" disabled={detailLoading} onClick={() => open(order.id)}>Ver detalle</button></article>)}</div>
      <div aria-live="polite">{detailLoading && <p role="status">Cargando detalle…</p>}{detail && <article className="cc-checkout-card"><h2>Detalle {detail.numero || `#${detail.id}`}</h2>{!detail.items.length && <p className="cc-shop-notice">El detalle de productos no está disponible. Conservá tu número de pedido para consultar al negocio.</p>}{detail.items.map((item,index) => <div className="cc-checkout-item" key={index}>{item.productoImagen && <img src={item.productoImagen} alt="" />}<div>{item.nombre || item.productoNombre || 'Producto'} × {item.cantidad}</div><strong>{formatPrice(item.subtotal)}</strong></div>)}<hr /><p>Pedido: {orderStatus(detail.estadoPedido || detail.estado)}</p><p>Pago: {orderStatus(detail.estadoPago || 'Información no disponible')}</p><p>Método de pago: {detail.metodoPago || 'A coordinar'}</p><p>Entrega: {detail.entrega?.direccion || detail.direccionEnvio || 'Información no disponible'} {detail.entrega?.ciudad || ''}</p>{typeof detail.zonaEnvio === 'string' && detail.zonaEnvio && <p>Zona: {detail.zonaEnvio}</p>}<p className="cc-checkout-total">Total <strong>{formatPrice(detail.total)}</strong></p>{detail.mensaje && <p className="cc-shop-notice">{detail.mensaje}</p>}<button className="cc-shop-secondary" onClick={() => setDetail(null)}>Cerrar detalle</button></article>}</div></div>
    </>}
  </section>;
}
