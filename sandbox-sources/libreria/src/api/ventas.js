/**
 * CONTRATO ESPERADO POR EL FRONTEND PARA VENTAS:
 * 
 * Objeto Venta:
 * {
 *   id: number | string,
 *   libroId: number | string,
 *   titulo: string,
 *   autor: string,
 *   precioUnitario: number,
 *   cantidad: number,
 *   total: number,
 *   fecha: string
 * }
 * 
 * Objeto Ranking:
 * {
 *   libroId: number | string,
 *   titulo: string,
 *   autor: string,
 *   unidades: number,
 *   ingresos: number
 * }
 * 
 * Funciones exportadas:
 * - registrarVenta(ventaData): Promise<Venta>
 * - listarVentas(): Promise<Venta[]>
 * - obtenerRanking(limite?: number): Promise<Ranking[]>
 * - obtenerResumen(): Promise<{ totalVentas: number, unidades: number, ingresos: number }>
 */

import { USE_MOCK_VENTAS, API_BASE } from './config';
import { INITIAL_VENTAS } from '../mocks/ventas';

const STORAGE_KEY = 'ayd_libreria_ventas_v2';

function getStoredVentas() {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_VENTAS));
    return [...INITIAL_VENTAS];
  }
  try {
    return JSON.parse(data);
  } catch {
    return [...INITIAL_VENTAS];
  }
}

function saveStoredVentas(ventas) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(ventas));
}

export async function registrarVenta({ libroId, titulo, autor, precioUnitario, cantidad }) {
  if (USE_MOCK_VENTAS) {
    await new Promise((r) => setTimeout(r, 200));
    const ventas = getStoredVentas();
    const cant = parseInt(cantidad, 10);
    const precio = parseFloat(precioUnitario);
    const now = new Date();
    const fecha = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`;
    const hora = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')} hrs`;

    const newId = ventas.length ? Math.max(...ventas.map((v) => Number(v.id) || 0)) + 1 : 1;
    const nuevaVenta = {
      id: newId,
      factura: `FAC-${9842 + newId}`,
      libroId,
      titulo,
      subtitulo: 'Venta en Mostrador',
      autor,
      precioUnitario: precio,
      cantidad: cant,
      total: precio * cant,
      fecha,
      hora,
      gradiente: 'from-primary-container to-primary',
      icon: 'point_of_sale'
    };
    ventas.unshift(nuevaVenta);
    saveStoredVentas(ventas);
    return nuevaVenta;
  }

  const res = await fetch(`${API_BASE}/ventas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      libro_id: libroId,
      titulo,
      autor,
      precio_unitario: precioUnitario,
      cantidad,
    }),
  });
  if (!res.ok) throw new Error(`Error ${res.status} al registrar venta`);
  return res.json();
}

export async function listarVentas() {
  if (USE_MOCK_VENTAS) {
    await new Promise((r) => setTimeout(r, 150));
    return getStoredVentas();
  }

  const res = await fetch(`${API_BASE}/ventas`);
  if (!res.ok) throw new Error(`Error ${res.status} al obtener ventas`);
  return res.json();
}

export async function obtenerRanking(limite = 10) {
  if (USE_MOCK_VENTAS) {
    await new Promise((r) => setTimeout(r, 150));
    const ventas = getStoredVentas();
    const map = {};

    ventas.forEach((v) => {
      const key = String(v.libroId);
      if (!map[key]) {
        map[key] = {
          libroId: v.libroId,
          titulo: v.titulo,
          autor: v.autor,
          unidades: 0,
          ingresos: 0,
        };
      }
      map[key].unidades += Number(v.cantidad) || 0;
      map[key].ingresos += Number(v.total) || 0;
    });

    const ranking = Object.values(map)
      .sort((a, b) => b.unidades - a.unidades)
      .slice(0, limite);

    return ranking;
  }

  const res = await fetch(`${API_BASE}/ventas/ranking?limit=${limite}`);
  if (!res.ok) throw new Error(`Error ${res.status} al obtener ranking`);
  return res.json();
}

export async function obtenerResumen() {
  if (USE_MOCK_VENTAS) {
    await new Promise((r) => setTimeout(r, 100));
    const ventas = getStoredVentas();
    const totalVentas = ventas.length;
    const unidades = ventas.reduce((acc, v) => acc + (Number(v.cantidad) || 0), 0);
    const ingresos = ventas.reduce((acc, v) => acc + (Number(v.total) || 0), 0);
    return { totalVentas, unidades, ingresos };
  }

  const res = await fetch(`${API_BASE}/ventas/resumen`);
  if (!res.ok) {
    // Si el endpoint resumen no existe, calculamos a partir de listarVentas
    const ventas = await listarVentas();
    const totalVentas = ventas.length;
    const unidades = ventas.reduce((acc, v) => acc + (Number(v.cantidad) || 0), 0);
    const ingresos = ventas.reduce((acc, v) => acc + (Number(v.total) || 0), 0);
    return { totalVentas, unidades, ingresos };
  }
  return res.json();
}
