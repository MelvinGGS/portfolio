// Configuracion central de conexion API y modo de datos mock
export const USE_MOCK_LIBROS = import.meta.env.VITE_MOCK_LIBROS !== 'false';
export const USE_MOCK_VENTAS = import.meta.env.VITE_MOCK_VENTAS !== 'false';

export const API_BASE = '/api';

console.log(`[Config] Modo de datos -> Libros Mock: ${USE_MOCK_LIBROS}, Ventas Mock: ${USE_MOCK_VENTAS}`);
