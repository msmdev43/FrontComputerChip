import { API_BASE_URL } from '../config/config';

// Las URLs /uploads pertenecen al servidor de la API, no al servidor de Vite.
export function mediaUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return '';
  const url = value.trim();
  if (url.startsWith('/images/')) return url;
  if (/^(https?:|blob:)/i.test(url)) return url;
  if (/^[a-z][a-z0-9+.-]*:/i.test(url) || url.startsWith('//')) return '';
  // Ignorar nombres de tipos .NET que devuelve un mapeo incompleto.
  if (url.includes('computerChip.Models')) return '';
  try {
    const base = new URL(API_BASE_URL, window.location.origin);
    return new URL(url.startsWith('/') ? url : `/${url}`, base.origin).href;
  } catch { return ''; }
}
