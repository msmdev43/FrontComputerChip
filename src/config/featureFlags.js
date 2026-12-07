export const featureFlags = {
  // El backend actual verifica propietario en GET /Pedidos/usuario/{id} y /Pedidos/{id}.
  customerOrders: import.meta.env.VITE_CUSTOMER_ORDERS_ENABLED !== 'false',
  // Comparación orientativa de atributos; no certifica compatibilidad completa.
  pcBuilder: (import.meta.env.VITE_PC_BUILDER_ENABLED ?? 'true').trim().toLowerCase() === 'true',
};
