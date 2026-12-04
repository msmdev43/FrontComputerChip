import clienteAxios from '../config/axiosClient';
import { mediaUrl } from '../utils/mediaUrl';

export const productImagesService = {
  async list(productId) {
    const { data } = await clienteAxios.get(`/Productos/${productId}/imagenes`);
    if (!Array.isArray(data) || data.some(image => !image.id || !mediaUrl(image.url))) throw new Error('Galería inválida');
    return data.map(image => ({ ...image, url: mediaUrl(image.url) })).sort((a,b) => a.orden - b.orden);
  },
  async replace(productId, images) {
    const body = new FormData();
    body.append('manifest', JSON.stringify(images.map((image, orden) => ({ id: image.id || null, archivo: image.file ? image.localId : null, orden, principal: orden === 0 }))));
    images.filter(image => image.file).forEach(image => body.append(image.localId, image.file));
    // El navegador genera el boundary. El cliente compartido usa JSON por defecto.
    return clienteAxios.put(`/Productos/${productId}/imagenes`, body, { headers: { 'Content-Type': undefined } });
  },
};
