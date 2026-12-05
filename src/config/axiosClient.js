import axios from 'axios';
import { API_BASE_URL } from './config';

// Crear instancia de axios con configuración base
const clienteAxios = axios.create({
    baseURL: API_BASE_URL,
    headers: { 
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    },
    timeout: 30000 // 30 segundos
});

clienteAxios.interceptors.request.use(
    config => {
        const isLoginEndpoint = 
            config.url?.includes('/login') || 
            config.url?.includes('/register') ||
            config.url?.includes('/refresh');
        
        if (!isLoginEndpoint) {
            // 1. Buscamos sesión de Admin y de Cliente
            const adminData = localStorage.getItem('adminAuth');
            const customerData = localStorage.getItem('customerAuth') || localStorage.getItem('token'); 
            
            let token = null;

            if (adminData) {
                try { token = JSON.parse(adminData).token; } catch (e) {}
            } 
            
           
            if (!token && customerData) {
                try {
                    
                    token = customerData.startsWith('{') ? JSON.parse(customerData).token : customerData;
                } catch (e) { 
                    token = customerData; 
                }
            }

            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
        }
        
        return config;
    },
    error => Promise.reject(error)
);

clienteAxios.interceptors.response.use(
    response => response,
    error => {
        if (error.response?.status === 401) {
            const adminData = localStorage.getItem('adminAuth');
            
            if (adminData) {
                try {
                    const parsed = JSON.parse(adminData);
                    if (parsed.token) {
                        localStorage.removeItem('adminAuth');
                        delete clienteAxios.defaults.headers.common['Authorization'];
                        if (typeof window !== 'undefined' && !window.location.pathname.includes('/admin/login')) {
                            window.location.href = '/admin/login?session=expired';
                        }
                    }
                } catch (error) {}
            }
        }
        return Promise.reject(error);
    }
);

export default clienteAxios;