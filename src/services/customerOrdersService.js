import { customerClient } from './customerAuthService';
import { mediaUrl } from '../utils/mediaUrl';

export const customerOrdersService = {
  async list(userId) {
    if (!Number.isInteger(Number(userId)) || Number(userId) <= 0) throw new Error('Usuario inválido');
    const { data } = await customerClient.get(`/Pedidos/usuario/${encodeURIComponent(userId)}`);
    if (!Array.isArray(data)) throw new Error('Respuesta de pedidos inválida');
    return data;
  },
  async detail(id) {
    const { data } = await customerClient.get(`/Pedidos/${encodeURIComponent(id)}`);
    if (!data?.id || !Array.isArray(data.items)) throw new Error('Detalle inválido');
    return { ...data, items: data.items.map(item => ({ ...item, productoImagen: mediaUrl(item.productoImagen) })) };
  },
};
