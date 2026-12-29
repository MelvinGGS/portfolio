/**
 * CONTRATO ESPERADO POR EL FRONTEND PARA LIBROS:
 * 
 * Objeto Libro:
 * {
 *   id: number | string,
 *   titulo: string,
 *   autor: string,
 *   precio: number,
 *   existencias: number,
 *   categoria?: string
 * }
 * 
 * Funciones exportadas:
 * - listarLibros({ q, autor, titulo, categoria }): Promise<Libro[]>
 * - obtenerLibro(id): Promise<Libro>
 * - crearLibro(libroData): Promise<Libro>
 * - actualizarLibro(id, libroData): Promise<Libro>
 * - eliminarLibro(id): Promise<boolean>
 * - descontarExistencias(id, cantidad): Promise<Libro>
 */

import { USE_MOCK_LIBROS, API_BASE } from './config';
import { INITIAL_LIBROS } from '../mocks/libros';

const STORAGE_KEY = 'ayd_libreria_libros_v2';

function getStoredLibros() {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_LIBROS));
    return [...INITIAL_LIBROS];
  }
  try {
    return JSON.parse(data);
  } catch {
    return [...INITIAL_LIBROS];
  }
}

function saveStoredLibros(libros) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(libros));
}

// Lanza un Error con el mensaje que devuelve libros-service ({ error, detalles })
async function handleResponse(res, mensajePorDefecto) {
  if (res.ok) return res.status === 204 ? null : res.json();
  let mensaje = `${mensajePorDefecto} (Error ${res.status})`;
  try {
    const body = await res.json();
    if (body.detalles && typeof body.detalles === 'object' && !('disponibles' in body.detalles)) {
      mensaje = Object.values(body.detalles).join('. ');
    } else if (body.error) {
      mensaje = body.error;
    }
  } catch {
    // respuesta sin JSON: se usa el mensaje por defecto
  }
  throw new Error(mensaje);
}

export async function listarLibros(filtros = {}) {
  if (USE_MOCK_LIBROS) {
    await new Promise((r) => setTimeout(r, 150));
    let libros = getStoredLibros();
    const { q, autor, titulo, categoria } = filtros;

    if (q) {
      const term = q.toLowerCase();
      libros = libros.filter(
        (l) => l.titulo.toLowerCase().includes(term) || l.autor.toLowerCase().includes(term)
      );
    }
    if (autor) {
      libros = libros.filter((l) => l.autor.toLowerCase().includes(autor.toLowerCase()));
    }
    if (titulo) {
      libros = libros.filter((l) => l.titulo.toLowerCase().includes(titulo.toLowerCase()));
    }
    if (categoria && categoria !== 'all') {
      libros = libros.filter((l) => l.categoria === categoria);
    }
    return libros;
  }

  // Conexion real a /api/libros
  const params = new URLSearchParams();
  if (filtros.q) params.append('q', filtros.q);
  if (filtros.autor) params.append('autor', filtros.autor);
  if (filtros.titulo) params.append('titulo', filtros.titulo);
  if (filtros.categoria) params.append('categoria', filtros.categoria);

  const res = await fetch(`${API_BASE}/libros?${params.toString()}`);
  return handleResponse(res, 'No se pudo consultar el catálogo');
}

export async function obtenerLibro(id) {
  if (USE_MOCK_LIBROS) {
    await new Promise((r) => setTimeout(r, 100));
    const libros = getStoredLibros();
    const libro = libros.find((l) => String(l.id) === String(id));
    if (!libro) throw new Error('Libro no encontrado');
    return libro;
  }

  const res = await fetch(`${API_BASE}/libros/${id}`);
  return handleResponse(res, 'No se pudo obtener el libro');
}

export async function crearLibro(data) {
  if (USE_MOCK_LIBROS) {
    await new Promise((r) => setTimeout(r, 200));
    const libros = getStoredLibros();
    const newId = libros.length ? Math.max(...libros.map((l) => Number(l.id) || 0)) + 1 : 1;
    const nuevo = {
      id: newId,
      titulo: data.titulo.trim(),
      autor: data.autor.trim(),
      precio: parseFloat(data.precio),
      existencias: parseInt(data.existencias, 10),
      categoria: data.categoria || 'literatura',
    };
    libros.push(nuevo);
    saveStoredLibros(libros);
    return nuevo;
  }

  const res = await fetch(`${API_BASE}/libros`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return handleResponse(res, 'No se pudo crear el libro');
}

export async function actualizarLibro(id, data) {
  if (USE_MOCK_LIBROS) {
    await new Promise((r) => setTimeout(r, 200));
    const libros = getStoredLibros();
    const idx = libros.findIndex((l) => String(l.id) === String(id));
    if (idx === -1) throw new Error('Libro no encontrado');
    libros[idx] = {
      ...libros[idx],
      titulo: data.titulo !== undefined ? data.titulo.trim() : libros[idx].titulo,
      autor: data.autor !== undefined ? data.autor.trim() : libros[idx].autor,
      precio: data.precio !== undefined ? parseFloat(data.precio) : libros[idx].precio,
      existencias: data.existencias !== undefined ? parseInt(data.existencias, 10) : libros[idx].existencias,
      categoria: data.categoria !== undefined ? data.categoria : libros[idx].categoria,
    };
    saveStoredLibros(libros);
    return libros[idx];
  }

  const res = await fetch(`${API_BASE}/libros/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return handleResponse(res, 'No se pudo actualizar el libro');
}

export async function eliminarLibro(id) {
  if (USE_MOCK_LIBROS) {
    await new Promise((r) => setTimeout(r, 150));
    let libros = getStoredLibros();
    libros = libros.filter((l) => String(l.id) !== String(id));
    saveStoredLibros(libros);
    return true;
  }

  const res = await fetch(`${API_BASE}/libros/${id}`, { method: 'DELETE' });
  await handleResponse(res, 'No se pudo eliminar el libro');
  return true;
}

export async function descontarExistencias(id, cantidad) {
  if (USE_MOCK_LIBROS) {
    await new Promise((r) => setTimeout(r, 100));
    const libros = getStoredLibros();
    const idx = libros.findIndex((l) => String(l.id) === String(id));
    if (idx === -1) throw new Error('Libro no encontrado');
    if (libros[idx].existencias < cantidad) {
      throw new Error('Existencias insuficientes para realizar la venta');
    }
    libros[idx].existencias -= cantidad;
    saveStoredLibros(libros);
    return libros[idx];
  }

  const res = await fetch(`${API_BASE}/libros/${id}/stock`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ cantidad }),
  });
  return handleResponse(res, 'No se pudieron descontar las existencias');
}
