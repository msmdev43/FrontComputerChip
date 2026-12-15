import { useState } from 'react';
import client from '../../config/axiosClient';
import { apiError } from '../../utils/apiError';
import { formatPrice } from '../../config/currency';
import { orderStatus } from '../../utils/orderUtils';
import '../../styles/OrderPayment.css';

export default function OrderOperations({ order, done }) {
  const [tracking, setTracking] = useState(order.seguimiento || '');
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const paid = order.estadoPago === 'APROBADO';
  const number = order.numero || '#' + order.id;
  const [draft, setDraft] = useState(false);
  const [notice, setNotice] = useState('');
  const subject = 'ComputerChip · ' + number;
  const link = new URL('/mis-pedidos?pedido=' + order.id, window.location.origin);
  const destination = link.protocol === 'https:' && !['localhost', '127.0.0.1', '[::1]'].includes(link.hostname)
    ? 'Mis pedidos: ' + link.href : 'Entrá a ComputerChip y seleccioná Mi cuenta → Mis pedidos.';
  const confirmed = order.estado === 'Confirmado' && !order.solicitudCancelacion &&
    ['NO_SOLICITADO','POR_PAGAR','RECHAZADO'].includes(order.estadoPago);
  const message = [
    order.compradorNombre ? 'Hola ' + order.compradorNombre + ',' : 'Hola,',
    confirmed ? 'Confirmamos la disponibilidad de tu pedido ' + number + '. Podés consultar las opciones de pago en Mis pedidos.'
      : 'Tu pedido ' + number + ' figura como ' + order.estado.toLowerCase() + '. Pago: ' + orderStatus(order.estadoPago) + '.',
    'Total: ' + formatPrice(order.total) + (order.seguimiento ? '\nSeguimiento: ' + order.seguimiento : ''),
    destination,
    'ComputerChip',
  ].join('\n\n');
  const mail = 'mailto:' + encodeURIComponent(order.compradorEmail) + '?subject=' +
    encodeURIComponent(subject) + '&body=' + encodeURIComponent(message);
  const gmail = 'https://mail.google.com/mail/?' + new URLSearchParams({
    view: 'cm', fs: '1', to: order.compradorEmail, su: subject, body: message,
  });
  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(message);
      setNotice('Mensaje copiado.');
    } catch {
      setNotice('Seleccioná el texto del mensaje y copialo manualmente.');
    }
  }
  async function send(refund) {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      if (refund) await client.post('/Pagos/' + order.id + '/reembolso');
      else await client.put('/Pagos/' + order.id + '/seguimiento', { texto: tracking });
      done(refund ? 'Reembolso solicitado. Verificá la acreditación antes de darlo por finalizado.' : 'Seguimiento guardado.');
    } catch (e) { setError(apiError(e)); setBusy(false); }
  }
  return <section className="cc-pay">
    <strong>Pago · {orderStatus(order.estadoPago)}</strong>
    {order.solicitudCancelacion && <p role="alert">{order.solicitudCancelacion === 'PAGO_DUPLICADO' ? 'Posible cobro duplicado. Revisá las operaciones en Mercado Pago.' : order.solicitudCancelacion === 'PAGO_TARDIO' ? 'Pago recibido después de cancelar. Revisá el reembolso.' : 'El cliente solicitó cancelar el pedido.'}</p>}
    {order.compradorEmail && <button type="button" aria-expanded={draft}
      onClick={() => { setDraft(!draft); setNotice(''); }}>
      {draft ? 'Cerrar borrador' : 'Preparar correo al cliente'}
    </button>}
    {draft && <>
      <p>Para: {order.compradorEmail}<br />Asunto: {subject}</p>
      <label>Mensaje
        <textarea readOnly rows={8} value={message} onFocus={e => e.target.select()} />
      </label>
      <p>Revisá la cuenta remitente antes de enviar desde tu correo.</p>
      <a href={gmail} target="_blank" rel="noopener noreferrer" className="cc-pay-primary">Abrir en Gmail</a>
      <button type="button" onClick={copyMessage}>Copiar mensaje</button>
      <a href={mail}>Usar aplicación de correo</a>
      {notice && <p role="status">{notice}</p>}
    </>}
    {paid && !order.solicitudCancelacion && ['Confirmado','Enviado'].includes(order.estado) && <>
      <label>Transporte y código de seguimiento<input maxLength={180} value={tracking} onChange={e => setTracking(e.target.value)} /></label>
      <button disabled={busy} onClick={() => send(false)}>Guardar seguimiento</button>
    </>}
    {error && <p role="alert">{error}</p>}
    {confirm ? <>
      <p>¿Devolver el total de {formatPrice(order.total)} al comprador del pedido {number}? Esta operación mueve dinero real en producción.</p>
      <button disabled={busy} onClick={() => send(true)}>Confirmar devolución total</button>
      <button disabled={busy} onClick={() => setConfirm(false)}>Volver</button>
    </> : (paid || order.estadoPago === 'REEMBOLSANDO') &&
      <button disabled={busy} onClick={() => setConfirm(true)}>{paid ? 'Reembolsar pedido' : 'Verificar o reintentar reembolso'}</button>}
  </section>;
}
