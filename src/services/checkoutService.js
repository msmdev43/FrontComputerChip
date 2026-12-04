import { customerClient } from './customerAuthService';

// Integración con CheckoutController. No utiliza el antiguo POST /Pedidos.
export const checkoutEnabled = import.meta.env.VITE_CHECKOUT_ENABLED !== 'false';
export const productImagesEnabled = import.meta.env.VITE_PRODUCT_IMAGES_ENABLED !== 'false';
export const checkoutService = {
  async quote(payload) {
    const { data } = await customerClient.post('/Checkout/cotizacion', payload);
    if (!data?.cotizacionId || !Array.isArray(data.items) || !['subtotal','envio','total'].every(key => Number.isFinite(data[key]) && data[key] >= 0) || typeof data.puedeConfirmar !== 'boolean') {
      throw new Error('No pudimos validar el resumen de tu pedido.');
    }
    if (!data.items.length || data.items.some(item => !item.productoId || typeof item.nombre !== 'string' || !Number.isInteger(item.cantidad) || item.cantidad < 1 || !Number.isFinite(item.subtotal) || item.subtotal < 0) || (data.advertencias !== undefined && (!Array.isArray(data.advertencias) || data.advertencias.some(value => typeof value !== 'string')))) throw new Error('El resumen de productos está incompleto.');
    return data;
  },
  async create(payload, key) {
    const { data } = await customerClient.post('/Checkout/pedidos', { cotizacionId: payload.cotizacionId }, { headers: { 'Idempotency-Key': key } });
    if (!data?.id || !data.numero || !data.estadoPedido) throw new Error('La respuesta del pedido está incompleta. Conservá tu carrito y consultá al negocio antes de reintentar.');
    return data;
  },
};
