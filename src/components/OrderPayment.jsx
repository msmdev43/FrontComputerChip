import { useEffect, useState } from 'react';
import { customerClient } from '../services/customerAuthService';
import { apiError } from '../utils/apiError';
import '../styles/OrderPayment.css';

const messages = {
  PENDIENTE: 'Estamos verificando la disponibilidad con el proveedor. Todavía no tenés que pagar.',
  CONFIRMADO: 'Disponibilidad confirmada.',
  ENVIADO: 'Tu pedido está en camino.',
  ENTREGADO: 'Pedido entregado.',
  CANCELADO: 'Pedido cancelado.',
};
const payments = {
  EN_PROCESO: 'Mercado Pago está procesando el pago. No vuelvas a pagar.',
  RECHAZADO: 'El pago fue rechazado.',
  REEMBOLSANDO: 'Estamos verificando el reembolso con Mercado Pago.',
  REEMBOLSADO: 'Mercado Pago confirmó el reembolso.',
  REEMBOLSO_PARCIAL: 'Se registró un reembolso parcial. Contactá a la tienda.',
  CONTRACARGO: 'Hay un contracargo registrado. Contactá a la tienda.',
  EN_REVISION: 'El pago está en revisión.',
};

export default function OrderPayment({ order, refresh }) {
  const [ready, setReady] = useState(null);
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState('');
  const state = order.estado.toUpperCase();
  const paid = order.estadoPago === 'APROBADO';
  const requested = !!order.solicitudCancelacion;
  const payable = state === 'CONFIRMADO' && !requested &&
    ['POR_PAGAR', 'NO_SOLICITADO', 'RECHAZADO'].includes(order.estadoPago);
  const immediate = state === 'PENDIENTE' || payable;
  const cancel = !requested && state !== 'CANCELADO' &&
    !['REEMBOLSANDO','REEMBOLSADO','CONTRACARGO'].includes(order.estadoPago);
  useEffect(() => {
    if (!payable) return;
    let active = true;
    customerClient.get('/Pagos/disponible').then(({ data }) => {
      if (active) setReady(data.disponible === true);
    }).catch(() => { if (active) setReady('error'); });
    return () => { active = false; };
  }, [payable]);

  async function submit(action) {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const { data } = await customerClient.post('/Pagos/' + order.id + '/' + action);
      if (action === 'checkout') {
        const url = new URL(data.url);
        if (url.protocol !== 'https:' || !['www.mercadopago.com.ar', 'www.mercadopago.com', 'sandbox.mercadopago.com', 'sandbox.mercadopago.com.ar'].includes(url.hostname)) throw new Error();
        window.location.assign(url.href);
        return;
      }
      refresh();
    } catch (err) {
      setError(apiError(err));
      setBusy(false);
    }
  }

  return <section className="cc-pay" aria-label="Gestión del pedido">
    <strong>{order.solicitudCancelacion === 'PAGO_DUPLICADO' ? 'Detectamos más de un cobro. Contactá a la tienda.' : order.solicitudCancelacion === 'PAGO_TARDIO' ? 'Recibimos un pago después de la cancelación. Estamos revisando la devolución.'
      : requested && order.estadoPago !== 'REEMBOLSANDO' ? 'Recibimos tu solicitud de cancelación. La tienda revisará el caso.'
      : payments[order.estadoPago] || (paid && state === 'CONFIRMADO' ? 'Pago aprobado. Estamos preparando tu pedido.' : messages[state])}</strong>
    {order.seguimiento && <p>Seguimiento · {order.seguimiento}</p>}
    {payable && ready === 'error' && <p role="alert">No pudimos consultar si el pago está habilitado. Actualizá el estado.</p>}
    {payable && ready === false && <p>El pago online todavía no está habilitado. Esperá el aviso de la tienda.</p>}
    {error && <p role="alert">{error}</p>}
    {confirming ? <>
      <p>{immediate ? '¿Confirmás que querés cancelar el pedido?' : '¿Enviar una solicitud de cancelación? La tienda revisará el reintegro.'}</p>
      <button disabled={busy} onClick={() => submit('cancelacion')}>Sí, confirmar</button>
      <button disabled={busy} onClick={() => setConfirming(false)}>Volver</button>
    </> : <>
      {payable && ready === true && <button className="cc-pay-primary" disabled={busy} onClick={() => submit('checkout')}>{busy ? 'Abriendo…' : 'Pagar con Mercado Pago'}</button>}
      <button disabled={busy} onClick={refresh}>Actualizar estado</button>
      {cancel && <button disabled={busy} onClick={() => setConfirming(true)}>{immediate ? 'Cancelar pedido' : 'Solicitar cancelación'}</button>}
    </>}
  </section>;
}
