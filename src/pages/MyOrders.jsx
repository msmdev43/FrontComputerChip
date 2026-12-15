import OrderPayment from '../components/OrderPayment';
import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import ShopDialog from '../components/ShopDialog';
import { FaArrowLeft } from 'react-icons/fa';
import { useCustomer } from '../context/CustomerContext';
import { customerOrdersService } from '../services/customerOrdersService';
import { apiError } from '../utils/apiError';
import { featureFlags } from '../config/featureFlags';
import { formatPrice } from '../config/currency';
import { orderStatus } from '../utils/orderUtils';
import '../styles/Checkout.css';

function OrderDetails({ order, onDismiss, reload }) {
  const [detail, setDetail] = useState(null);
  const [checking, setChecking] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return Number(params.get('pedido')) === order.id && (params.has('payment_id') || params.has('collection_id'));
  });
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    customerOrdersService.detail(order.id)
      .then(data => { if (active) setDetail(data); })
      .catch(err => {
        if (active) setError(apiError(err, 'No pudimos consultar el detalle del pedido.'));
      });
    return () => { active = false; };
  }, [order.id, attempt]);

  useEffect(() => {
    if (!checking || !detail) return;
    if (!['POR_PAGAR', 'EN_PROCESO'].includes(detail.estadoPago)) return;
    let active = true;
    let timer;
    let count = 0;
    async function check() {
      try {
        const updated = await customerOrdersService.detail(order.id);
        if (!active) return;
        if (updated.estadoPago !== detail.estadoPago || updated.estado !== detail.estado) {
          setDetail(updated);
          setChecking(false);
          reload();
          return;
        }
      } catch { /* Permitir una actualización manual al terminar los reintentos. */ }
      if (!active) return;
      if (++count === 5) setChecking(false);
      else timer = window.setTimeout(check, 3000);
    }
    timer = window.setTimeout(check, 2000);
    return () => { active = false; window.clearTimeout(timer); };
  }, [checking, detail, order.id, reload]);

  return (
    <ShopDialog title={`Detalle del pedido ${order.numero || `#${order.id}`}`} onDismiss={onDismiss}>
      {!detail && !error && <p role="status">Cargando detalle…</p>}
      {error && <div role="alert" className="orders-error">
        {error}
        <button type="button" onClick={() => { setError(''); setAttempt(value => value + 1); }}>Reintentar</button>
      </div>}
      {detail && <>
        {!detail.items?.length && (
          <p className="order-info-label" style={{ margin: '1rem 0' }}>
            El detalle de productos no está disponible. Conservá tu número de pedido para consultar al negocio.
          </p>
        )}

        <div className="order-items-list">
          {detail.items?.map((item, index) => (
            <div className="order-item-row" key={index}>
              {item.productoImagen && <img src={item.productoImagen} alt="" className="order-item-img" />}
              <div className="order-item-info">
                <p>{item.nombre || item.productoNombre || 'Producto'}</p>
                <small>Cantidad: {item.cantidad}</small>
              </div>
              <strong>{formatPrice(item.subtotal)}</strong>
            </div>
          ))}
        </div>

        <hr className="order-divider" />
        
        <div className="order-detail-info">
          <p><strong>Pedido:</strong> {orderStatus(detail.estadoPedido || detail.estado)}</p>
          <p><strong>Pago:</strong> {orderStatus(detail.estadoPago || 'Información no disponible')}</p>
          <p><strong>Método de pago:</strong> {detail.metodoPago || (detail.estadoPago === 'NO_SOLICITADO' ? 'A coordinar' : 'Mercado Pago')}</p>
          <p><strong>Entrega:</strong> {detail.entrega?.direccion || detail.direccionEnvio || 'Información no disponible'} {detail.entrega?.ciudad || ''}</p>
          {typeof detail.zonaEnvio === 'string' && detail.zonaEnvio && <p><strong>Zona:</strong> {detail.zonaEnvio}</p>}
        </div>

        {checking && ['POR_PAGAR', 'EN_PROCESO'].includes(detail.estadoPago)
          ? <p role="status">Consultando el pago. Si ya pagaste, no repitas la operación.</p>
          : <OrderPayment order={detail} refresh={() => {
          setDetail(null);
          setAttempt(value => value + 1);
          reload();
        }} />}
        <p className="order-detail-total">Total: <strong>{formatPrice(detail.total)}</strong></p>
        {detail.mensaje && <p className="order-info-label">{detail.mensaje}</p>}
      </>}
    </ShopDialog>
  );
}

export default function MyOrders() {
  const { user, isAuthenticated } = useCustomer();
  const [returnId, setReturnId] = useState(() => Number(new URLSearchParams(window.location.search).get('pedido')));
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(featureFlags.customerOrders);
  const [error, setError] = useState(''), [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    if (!isAuthenticated || !featureFlags.customerOrders) return;
    customerOrdersService.list(user?.id).then(data => {
      if (!Array.isArray(data)) throw new Error('Formato inválido');
      if (active) setOrders(data);
    }).catch(err => { if (active) setError(apiError(err, 'No pudimos cargar tus pedidos. Intentá nuevamente.')); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [isAuthenticated, user?.id, attempt]);

  // Volver del checkout solo abre el pedido. El estado siempre viene de la API.
  const opened = selectedOrder || orders.find(row => row.id === returnId);
  const getStatusClass = (status) => {
    if (!status) return '';
    const s = status.toLowerCase();
    if (s.includes('pendiente')) return 'status-pendiente';
    if (s.includes('confirmado')) return 'status-confirmado';
    if (s.includes('enviado')) return 'status-enviado';
    if (s.includes('entregado')) return 'status-entregado';
    if (s.includes('cancelado')) return 'status-cancelado';
    return '';
  };

  // 🔥 NUEVO: Ordenar pedidos (Pendientes/Enviados primero, Entregados/Cancelados al final)
  const sortedOrders = [...orders].sort((a, b) => {
    const statusA = (a.estadoPedido || a.estado || '').toLowerCase();
    const statusB = (b.estadoPedido || b.estado || '').toLowerCase();
    
    // Si A es entregado/cancelado y B no, B va primero
    if ((statusA.includes('entregado') || statusA.includes('cancelado')) && 
        !(statusB.includes('entregado') || statusB.includes('cancelado'))) {
      return 1;
    }
    // Si B es entregado/cancelado y A no, A va primero
    if ((statusB.includes('entregado') || statusB.includes('cancelado')) && 
        !(statusA.includes('entregado') || statusA.includes('cancelado'))) {
      return -1;
    }
    return 0;
  });

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  return (
    <section className="orders-page">
      
      {/* HEADER CENTRADO */}
      <div className="orders-header">
        <Link to="/mi-cuenta" className="btn-back-circle" title="Volver a mi cuenta">
          <FaArrowLeft />
        </Link>
        <h1>Mis Pedidos</h1>
        <p className="orders-description">
          Consultá el estado de tus compras y pedidos pendientes.
        </p>
      </div>

      {!featureFlags.customerOrders ? (
        <div className="orders-empty">
          <h2>El seguimiento estará disponible próximamente</h2>
          <p>Cuando se habiliten las compras, vas a encontrar acá tus pedidos y su detalle.</p>
          <Link className="btn-view-detail" to="/productos">Explorar productos</Link>
        </div>
      ) : (
        <>
          {loading && <p role="status" className="orders-loader">Buscando tus pedidos…</p>}
          
          {error && (
            <div className="orders-error" role="alert">
              {error} <button onClick={() => { setLoading(true); setError(''); setAttempt(value => value + 1); }}>Reintentar</button>
            </div>
          )}

          {!loading && !error && !orders.length && (
            <div className="orders-empty">
              <h2>Todavía no tenés pedidos</h2>
              <p>Cuando realices una compra, aparecerá acá.</p>
              <Link className="btn-view-detail" to="/productos">Ver productos</Link>
            </div>
          )}

          {/* GRILLA DE PEDIDOS */}
          {orders.length > 0 && (
            <div className="orders-grid">
              {sortedOrders.map(order => (
                <article className="order-card" key={order.id}>
                  
                  <div className="order-card-header">
                    <h3 className="order-id">Pedido {order.numero || `#${order.id}`}</h3>
                    {order.createdAt && (
                      <span className="order-date">
                        {new Date(order.createdAt).toLocaleDateString('es-AR')}
                      </span>
                    )}
                  </div>

                  <div className="order-details">
                    <div className="order-info-row">
                      <span className="order-info-label">Estado:</span>
                      <span className={`status-badge ${getStatusClass(order.estadoPedido || order.estado)}`}>
                        {orderStatus(order.estadoPedido || order.estado)}
                      </span>
                    </div>
                    <div className="order-info-row">
                      <span className="order-info-label">Pago:</span>
                      <span className={`status-badge ${getStatusClass(order.estadoPago || 'Pendiente')}`}>
                        {orderStatus(order.estadoPago || 'Pendiente de información')}
                      </span>
                    </div>
                  </div>

                  <div className="order-footer">
                    <span className="order-total">{formatPrice(order.total)}</span>
                    <button className="btn-view-detail" type="button" aria-haspopup="dialog" onClick={() => setSelectedOrder(order)}>
                      Ver detalle
                    </button>
                  </div>

                </article>
              ))}
            </div>
          )}

          {opened && <OrderDetails key={opened.id} order={opened}
            reload={() => setAttempt(value => value + 1)}
            onDismiss={() => { setSelectedOrder(null); setReturnId(0); }} />}
        </>
      )}
    </section>
  );
}
