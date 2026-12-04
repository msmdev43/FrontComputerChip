const storageKey = userId => `cc-checkout-attempt-${userId}`;
export function readAttempt(userId) {
  if (!userId) return null;
  try {
    const data = JSON.parse(sessionStorage.getItem(storageKey(userId)) || 'null');
    return data?.userId === userId && data.quote?.cotizacionId && data.key ? data : null;
  } catch { return null; }
}
export function saveAttempt(userId, data) {
  try { sessionStorage.setItem(storageKey(userId), JSON.stringify({ ...data, userId })); } catch { /* Se conserva el intento en memoria. */ }
}
export function forgetAttempt(userId) {
  try { sessionStorage.removeItem(storageKey(userId)); } catch { /* Sin almacenamiento. */ }
}
