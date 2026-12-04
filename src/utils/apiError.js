export function apiError(error, fallback = 'No pudimos completar la operación. Intentá nuevamente.') {
  if (error.response?.status === 401) return 'Tu sesión venció. Volvé a ingresar.';
  if (error.response?.status === 403) return 'Tu cuenta no tiene permiso para realizar esta operación.';
  const data = error.response?.data;
  const message = data?.error || data?.Error;
  if (typeof message === 'string') return message;
  if (data?.errors && typeof data.errors === 'object') {
    const messages = Object.values(data.errors).flat().filter(value => typeof value === 'string');
    if (messages.length) return messages.join(' ');
  }
  return fallback;
}
