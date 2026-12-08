import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useCustomer } from '../context/CustomerContext';
import { checkoutEnabled, checkoutService } from '../services/checkoutService';
import { formatPrice } from '../config/currency';
import { getProductPricing } from '../utils/productUtils';
import '../styles/Checkout.css';
import { apiError } from '../utils/apiError';
import { readAttempt, saveAttempt, forgetAttempt } from '../utils/checkoutAttempt';

const fields = [ ['nombre', 'Nombre y apellido', 'name'], ['email', 'Correo electrónico', 'email'], ['telefono', 'Teléfono', 'tel'] ];
export default function Checkout() {
  const { cartItems, removePurchasedItems } = useCart();
  const { user, isAuthenticated } = useCustomer();
  const [recovery] = useState(() => readAttempt(user?.id));
  const [form, setForm] = useState(() => {
    const empty = { nombre: user?.nombreCompleto || '', email: user?.email || '', telefono: user?.celular || '', provincia: '', ciudad: '', codigoPostal: '', direccion: '', observaciones: '' };
    try { const draft = recovery?.form || JSON.parse(sessionStorage.getItem('cc-checkout-draft') || '{}'); return Object.fromEntries(Object.entries(empty).map(([key,value]) => [key, typeof draft[key] === 'string' ? draft[key] : value])); } catch { return empty; }
  });
  useEffect(() => { try { sessionStorage.setItem('cc-checkout-draft', JSON.stringify(form)); } catch { /* El formulario sigue disponible en memoria. */ } }, [form]);
  const [step, setStep] = useState(recovery ? 2 : 1);
  const [quote, setQuote] = useState(recovery?.quote || null);
  const [receipt, setReceipt] = useState(null);
  const [uncertain, setUncertain] = useState(!!recovery);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [accepted, setAccepted] = useState(false);
  const pending = useRef(false);
  const key = useRef(recovery?.key || null);
  const cartSignature = JSON.stringify(cartItems.map(item => [item.id, item.cantidad]));
  const heading = useRef(null);
  const changeStep = value => { setStep(value); setTimeout(() => heading.current?.focus(), 0); };
  const payload = () => ({ items: cartItems.map(item => ({ productoId: item.id, cantidad: item.cantidad })), comprador: { nombre: form.nombre.trim(), email: form.email.trim(), telefono: form.telefono.trim() }, entrega: { tipo: 'envio', provincia: form.provincia.trim(), ciudad: form.ciudad.trim(), codigoPostal: form.codigoPostal.trim(), direccion: form.direccion.trim() }, observaciones: form.observaciones.trim() });
  const review = async event => {
    event.preventDefault();
    if (pending.current) return;
    setError('');
    if (uncertain) { setError('Hay una solicitud pendiente de respuesta. Reintentá esa solicitud antes de preparar otra.'); return; }
    const values = payload();
    if ([...Object.values(values.comprador), ...Object.values(values.entrega)].some(value => !value.trim()) || form.telefono.replace(/\D/g, '').length < 6) { setError('Completá los datos y un teléfono válido de al menos 6 dígitos.'); return; }
    if (!checkoutEnabled) { changeStep(2); return; }
    if (!isAuthenticated) { setError('Ingresá a tu cuenta para consultar el total definitivo.'); return; }
    pending.current = true; setBusy(true);
    try { const data = await checkoutService.quote(values); setQuote({ ...data, cartSignature, userId: user.id }); key.current = null; setAccepted(false); changeStep(2); }
    catch (err) { setError(apiError(err, 'No pudimos obtener el total. Tus productos siguen en el carrito.')); }
    finally { pending.current = false; setBusy(false); }
  };
  const confirm = async () => {
    if (pending.current || !checkoutEnabled || !quote?.puedeConfirmar || (!accepted && !uncertain)) return;
    if (!isAuthenticated || quote.userId !== user?.id) { setError('Ingresá con la cuenta que preparó el pedido.'); return; }
    if (!uncertain && quote.cartSignature !== cartSignature) { setError('Tu carrito cambió. Volvé a revisar los datos para actualizar el resumen.'); return; }
    pending.current = true; setBusy(true); setError('');
    key.current ||= crypto.randomUUID();
    saveAttempt(user.id, { quote, key: key.current, form });
    try {
      const data = await checkoutService.create({ cotizacionId: quote.cotizacionId }, key.current);
      setReceipt(data); setUncertain(false); forgetAttempt(user.id);
      removePurchasedItems(quote.items.map(item => ({ id: item.productoId, cantidad: item.cantidad })));
      try { sessionStorage.removeItem('cc-checkout-draft'); } catch { /* Sin almacenamiento. */ }
    } catch (err) {
      const definitive = [400, 403, 409, 422].includes(err.response?.status);
      setUncertain(!definitive);
      if (definitive) { forgetAttempt(user.id); setQuote(null); changeStep(1); }
      setError(apiError(err, 'No pudimos confirmar la respuesta. Reintentá la misma solicitud o consultá tus pedidos antes de preparar otra.'));
    }
    finally { pending.current = false; setBusy(false); }
  };
  if (receipt) return <section className="cc-checkout"><div className="cc-checkout-card"><span className="cc-checkout-kicker">PEDIDO RECIBIDO</span><h1>Gracias por tu pedido</h1><p>Número <strong>{receipt.numero}</strong></p><p>{receipt.mensaje || 'El negocio revisará la disponibilidad con el proveedor y te informará cómo continuar.'}</p><p>Recibir el pedido no confirma el pago ni la disponibilidad.</p><Link className="cc-shop-button" to="/mi-cuenta">Ir a mi cuenta</Link><Link to="/productos">Seguir explorando</Link></div></section>;
  if (!cartItems.length && !uncertain) return <section className="cc-checkout"><h1>Tu carrito está vacío</h1><p>Elegí los productos para preparar tu pedido.</p><Link className="cc-shop-button" to="/productos">Explorar productos</Link></section>;
  const estimated = cartItems.reduce((sum, item) => sum + getProductPricing(item).price * item.cantidad, 0);
  return <section className="cc-checkout" aria-busy={busy}>
    <Link to="/carrito">← Volver al carrito</Link><h1 ref={heading} tabIndex={-1}>Prepará tu pedido</h1>
    <ol className="cc-checkout-steps" aria-label="Pasos del pedido"><li aria-current={step === 1 ? 'step' : undefined}>1. Tus datos</li><li aria-current={step === 2 ? 'step' : undefined}>2. Revisar pedido</li><li>3. Disponibilidad y pago</li></ol>
    {!checkoutEnabled && <p className="cc-shop-notice" role="status">Estamos preparando la compra online. Podés completar y revisar tus datos, pero todavía no se envían pedidos ni se realizan cobros.</p>}
    {error && <p className="cc-shop-error" role="alert">{error}</p>}
    {uncertain && <p className="cc-shop-notice" role="status">Hay un pedido pendiente de respuesta. El reintento conserva la misma clave para evitar duplicados. <Link to="/mis-pedidos">Consultar mis pedidos</Link></p>}
    <div className="cc-checkout-grid"><div className="cc-checkout-card">
      {step === 1 ? <form onSubmit={review}><h2>Datos de contacto</h2><p>Los usaremos para coordinar la disponibilidad y la entrega.</p><fieldset disabled={busy} className="cc-checkout-fields">
        {fields.map(([name, label, complete]) => <label key={name} htmlFor={`checkout-${name}`}>{label}<input id={`checkout-${name}`} name={name} required maxLength={name === 'email' ? 254 : name === 'telefono' ? 40 : 150} type={name === 'email' ? 'email' : name === 'telefono' ? 'tel' : 'text'} autoComplete={complete} value={form[name]} onChange={e => setForm({ ...form, [name]: e.target.value })} /></label>)}
        <h2>Dirección de entrega</h2><p>La cobertura y el costo se verifican antes de confirmar el pedido.</p>
        {[['provincia','Provincia','address-level1'],['ciudad','Localidad','address-level2'],['codigoPostal','Código postal','postal-code'],['direccion','Calle, número, piso y departamento','street-address']].map(([name,label,complete]) => <label key={name} htmlFor={`checkout-${name}`}>{label}<input id={`checkout-${name}`} name={name} required pattern=".*\S.*" maxLength={name === 'codigoPostal' ? 12 : 200} autoComplete={complete} value={form[name]} onChange={e => setForm({ ...form, [name]: e.target.value })} /></label>)}
        <label htmlFor="checkout-notes">Observaciones (opcional)<textarea id="checkout-notes" maxLength={500} value={form.observaciones} onChange={e => setForm({ ...form, observaciones: e.target.value })} /></label>
        {checkoutEnabled && !isAuthenticated && <p><Link to="/login?next=/checkout">Ingresar para continuar</Link></p>}
        <button className="cc-shop-button" type="submit">{busy ? 'Consultando…' : 'Revisar pedido'}</button>
      </fieldset></form> : <><h2>Revisá tus datos</h2><p>{form.nombre}<br />{form.email}<br />{form.telefono}</p><h3>Entrega a domicilio</h3><p>{form.direccion}<br />{form.ciudad}, {form.provincia} · {form.codigoPostal}</p>{form.observaciones && <p>{form.observaciones}</p>}<button type="button" disabled={busy || uncertain} className="cc-shop-secondary" onClick={() => { setQuote(null); setAccepted(false); changeStep(1); }}>Editar datos</button><h3>¿Cómo sigue?</h3><p>El negocio confirma la disponibilidad con el proveedor y te informa las instrucciones de pago y el plazo de preparación. En este paso no se cobra.</p>
        {quote?.advertencias?.map((message, index) => <p className="cc-shop-notice" key={index}>{message}</p>)}
</>}
    </div><aside className="cc-checkout-card cc-checkout-summary"><h2>Tu selección</h2>{cartItems.map(item => <div className="cc-checkout-item" key={item.id}><img src={item.imagen || '/images/product-placeholder.webp'} alt="" /><div><strong>{item.nombre}</strong><small>Cantidad: {item.cantidad}</small></div><span>{formatPrice(getProductPricing(item).price * item.cantidad)}</span></div>)}
      {quote && step === 2 && quote.cartSignature === cartSignature ? <><h3>Importes actualizados</h3>{quote.items.map(item => <p key={item.productoId}>{item.nombre} × {item.cantidad} <strong>{formatPrice(item.subtotal)}</strong></p>)}<p>Subtotal confirmado <strong>{formatPrice(quote.subtotal)}</strong></p><p>Envío <strong>{formatPrice(quote.envio)}</strong></p><p className="cc-checkout-total">Total <strong>{formatPrice(quote.total)}</strong></p><small>Estos importes reemplazan los precios estimados de la selección.</small></> : <><p className="cc-checkout-total">Subtotal estimado <strong>{formatPrice(estimated)}</strong></p><p>Envío a confirmar según tu zona.</p></>}
      <p className="cc-shop-notice">Productos sujetos a disponibilidad del proveedor.</p>
    </aside>
    {step === 2 && <div className="cc-checkout-card cc-checkout-confirm">
        <label className="cc-shop-check"><input type="checkbox" checked={accepted} disabled={busy || !checkoutEnabled} onChange={e => setAccepted(e.target.checked)} />Revisé mis datos y entiendo que la disponibilidad debe confirmarse con el proveedor.</label>
        <button type="button" className="cc-shop-button" disabled={busy || !checkoutEnabled || !isAuthenticated || quote?.userId !== user?.id || !quote?.puedeConfirmar || (!uncertain && (!accepted || quote?.cartSignature !== cartSignature))} onClick={confirm}>{busy ? 'Enviando…' : uncertain ? 'Reintentar la misma solicitud' : 'Enviar pedido para confirmar disponibilidad'}</button>{quote && quote.cartSignature !== cartSignature && !uncertain && <p role="alert">Tu carrito cambió. Editá los datos para actualizar el resumen.</p>}
    </div>}
    </div>
  </section>;
}
