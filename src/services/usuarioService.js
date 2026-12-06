import clienteAxios from '../config/axiosClient'; // Admin
import { customerClient } from './customerAuthService'; // Cliente (¡NUEVO!)
import { ENDPOINTS } from '../config/config';

export const usuarioService = {
  // ==========================================
  // ENDPOINTS DE ADMIN (Usan clienteAxios)
  // ==========================================
  getAll: async () => {
    const { data } = await clienteAxios.get(ENDPOINTS.usuarios.all);
    return data;
  },

  getById: async (id) => {
    const { data } = await clienteAxios.get(ENDPOINTS.usuarios.porId(id));
    return data;
  },

  buscar: async (q) => {
    const { data } = await clienteAxios.get(ENDPOINTS.usuarios.buscar(q));
    return data;
  },

  getRecientes: async (days = 7) => {
    const { data } = await clienteAxios.get(ENDPOINTS.usuarios.recientes(days));
    return data;
  },

  getStats: async () => {
    const { data } = await clienteAxios.get(ENDPOINTS.usuarios.stats);
    return data;
  },

  eliminar: async (id) => {
    const { data } = await clienteAxios.delete(ENDPOINTS.usuarios.eliminar(id));
    return data;
  },

  // ==========================================
  // ENDPOINTS DE CLIENTE (Usan customerClient)
  // ==========================================
  putPerfil: async (id, perfil) => {
    const { data } = await customerClient.put(ENDPOINTS.usuarios.perfil(id), perfil);
    return data;
  },

  getMe: async () => {
    const { data } = await customerClient.get(ENDPOINTS.usuarios.me);
    return data;
  },

  toggleFavorito: async (productoId) => {
    const { data } = await customerClient.post(ENDPOINTS.usuarios.toggleFavorito(productoId));
    return data;
  },

  checkFavorito: async (productoId) => {
    const { data } = await customerClient.get(ENDPOINTS.usuarios.checkFavorito(productoId));
    return data; 
  },
  
  getFavoritos: async () => {
    const { data } = await customerClient.get(ENDPOINTS.usuarios.getFavoritos);
    return data; 
  }
};

export default usuarioService;