import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { listarLibros } from '../api/libros';
import BookCard from '../components/BookCard';
import SaleDialog from '../components/SaleDialog';

export default function Catalogo() {
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';

  const [searchTerm, setSearchTerm] = useState(initialQuery);
  const [campo, setCampo] = useState('todos');
  const [orden, setOrden] = useState('az');
  const [soloDisponibles, setSoloDisponibles] = useState(false);

  const [libros, setLibros] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBookForSale, setSelectedBookForSale] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  useEffect(() => {
    loadLibros();
  }, []);

  async function loadLibros() {
    try {
      setLoading(true);
      const data = await listarLibros();
      setLibros(data);
    } catch (err) {
      console.error('Error al listar libros:', err);
    } finally {
      setLoading(false);
    }
  }

  // Filtrado y ordenamiento en cliente
  const filteredLibros = libros
    .filter((libro) => {
      if (soloDisponibles && libro.existencias <= 0) return false;
      if (!searchTerm.trim()) return true;

      const term = searchTerm.toLowerCase();
      if (campo === 'titulo') return (libro.titulo || '').toLowerCase().includes(term);
      if (campo === 'autor') return (libro.autor || '').toLowerCase().includes(term);
      return (
        (libro.titulo || '').toLowerCase().includes(term) ||
        (libro.autor || '').toLowerCase().includes(term) ||
        (libro.tag || '').toLowerCase().includes(term)
      );
    })
    .sort((a, b) => {
      if (orden === 'az') return a.titulo.localeCompare(b.titulo);
      if (orden === 'za') return b.titulo.localeCompare(a.titulo);
      if (orden === 'price-asc') return a.precio - b.precio;
      if (orden === 'price-desc') return b.precio - a.precio;
      if (orden === 'stock') return b.existencias - a.existencias;
      return 0;
    });

  function showToast(msg) {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 4500);
  }

  function handleSaleSuccess(msg) {
    showToast(msg);
    loadLibros();
  }

  // Generate dynamic query string preview
  const queryPreview = `?q=${encodeURIComponent(searchTerm)}&campo=${campo}&disponibles=${soloDisponibles}&orden=${orden}`;

  return (
    <div className="w-full flex-1 bg-background">
      <div className="max-w-7xl mx-auto px-margin-mobile sm:px-gutter lg:px-margin py-margin">
        <div className="flex flex-col w-full">
          {/* Toast Notifier */}
          {toastMessage && (
            <div className="fixed top-20 right-4 sm:right-6 z-50 flex items-center gap-space-sm bg-surface-container-lowest text-on-surface px-space-md py-space-sm rounded-lg shadow-xl border-l-4 border-secondary pointer-events-auto transition-all animate-fadeIn">
              <span className="material-symbols-outlined text-secondary text-[20px]">
                check_circle
              </span>
              <div className="flex flex-col">
                <span className="font-label-md text-label-md text-primary">Notificación</span>
                <span className="font-body-sm text-body-sm text-on-surface-variant">
                  {toastMessage}
                </span>
              </div>
              <button
                className="ml-space-sm text-outline hover:text-on-surface"
                onClick={() => setToastMessage(null)}
                type="button"
              >
                <span className="material-symbols-outlined text-[16px]">close</span>
              </button>
            </div>
          )}

          {/* Header & Metadata Bar */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-md mb-space-lg">
            <div>
              <div className="flex items-center gap-space-sm mb-space-xs">
                <span className="font-label-sm text-label-sm text-secondary uppercase tracking-widest font-semibold">
                  Acervo Bibliográfico
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
                <span className="font-label-sm text-label-sm text-outline">
                  Facultad de Ingeniería &amp; Humanidades
                </span>
              </div>
              <h1 className="font-headline-lg text-headline-lg text-primary tracking-tight">
                Catálogo de Libros
              </h1>
            </div>
            <div className="flex items-center gap-space-sm self-start md:self-auto">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-container text-on-primary font-label-md text-label-md shadow-sm">
                <span className="material-symbols-outlined text-[16px] text-secondary-fixed-dim">
                  menu_book
                </span>
                <span id="total-books-counter">{libros.length}</span> libros disponibles
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm">
                <span className="material-symbols-outlined text-[14px]">sync</span>
                Actualizado hoy
              </span>
            </div>
          </div>

          {/* Search & Filter Controls Surface */}
          <div className="bg-surface-container-lowest rounded-xl p-space-md lg:p-space-lg shadow-sm mb-space-xl">
            <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-space-md">
              {/* Search Input Container */}
              <div className="relative flex-1 min-w-0">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <span className="material-symbols-outlined text-outline text-[20px]">search</span>
                </div>
                <input
                  className="w-full pl-10 pr-10 py-2.5 bg-surface-container-low rounded-lg font-body-md text-body-md text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:shadow-md transition-all outline-none"
                  id="catalog-search"
                  placeholder="Buscar por título, autor o palabra clave..."
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              {/* Filter Controls Row */}
              <div className="flex flex-wrap items-center gap-space-sm sm:gap-space-md">
                {/* Field Selector */}
                <div className="flex items-center bg-surface-container-low rounded-lg p-1">
                  <label className="sr-only" htmlFor="field-filter">
                    Filtrar por campo
                  </label>
                  <span className="material-symbols-outlined text-outline text-[18px] ml-2">
                    filter_list
                  </span>
                  <select
                    className="bg-transparent font-label-md text-label-md text-on-surface px-2 py-1.5 outline-none cursor-pointer"
                    id="field-filter"
                    value={campo}
                    onChange={(e) => setCampo(e.target.value)}
                  >
                    <option value="todos">Todos los campos</option>
                    <option value="titulo">Título</option>
                    <option value="autor">Autor</option>
                  </select>
                </div>

                {/* Sort Selector */}
                <div className="flex items-center bg-surface-container-low rounded-lg p-1">
                  <label className="sr-only" htmlFor="sort-order">
                    Ordenar catálogo
                  </label>
                  <span className="material-symbols-outlined text-outline text-[18px] ml-2">
                    swap_vert
                  </span>
                  <select
                    className="bg-transparent font-label-md text-label-md text-on-surface px-2 py-1.5 outline-none cursor-pointer"
                    id="sort-order"
                    value={orden}
                    onChange={(e) => setOrden(e.target.value)}
                  >
                    <option value="az">Título A-Z</option>
                    <option value="za">Título Z-A</option>
                    <option value="price-asc">Precio ↑</option>
                    <option value="price-desc">Precio ↓</option>
                    <option value="stock">Mayor existencia</option>
                  </select>
                </div>

                {/* Stock Toggle Switch */}
                <label className="flex items-center gap-2 cursor-pointer bg-surface-container-low hover:bg-surface-container px-3 py-2 rounded-lg transition-colors select-none">
                  <input
                    checked={soloDisponibles}
                    onChange={(e) => setSoloDisponibles(e.target.checked)}
                    className="sr-only peer"
                    id="stock-toggle"
                    type="checkbox"
                  />
                  <div className="w-9 h-5 bg-surface-variant peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-surface-container-lowest after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary-container relative"></div>
                  <span className="font-label-md text-label-md text-on-surface">
                    Solo disponibles
                  </span>
                </label>
              </div>
            </div>

            {/* Live Query Bar Indicator */}
            <div className="mt-space-sm pt-space-xs flex flex-wrap items-center justify-between text-on-surface-variant font-label-sm text-label-sm">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[14px] text-outline">terminal</span>
                <span>Consulta activa:</span>
                <code
                  className="px-2 py-0.5 rounded bg-surface-container font-mono text-[11px] text-primary font-semibold"
                  id="query-preview"
                >
                  {queryPreview}
                </code>
              </div>
              <div className="text-on-surface-variant font-body-sm" id="filter-stats">
                Mostrando{' '}
                <strong className="text-primary font-semibold" id="displayed-count">
                  {filteredLibros.length}
                </strong>{' '}
                de {libros.length} obras en catálogo
              </div>
            </div>
          </div>

          {/* Primary Catalog Grid */}
          {loading ? (
            <div className="py-16 text-center text-on-surface-variant font-body-md">
              Cargando catálogo de libros...
            </div>
          ) : filteredLibros.length === 0 ? (
            <div className="py-16 text-center bg-surface-container-lowest rounded-xl p-8 border border-outline-variant/30 mb-space-xl">
              <span className="material-symbols-outlined text-[36px] text-outline mb-2">
                menu_book
              </span>
              <p className="font-headline-sm text-headline-sm text-primary mb-1">
                No se encontraron libros coincidentes
              </p>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Intenta ajustar o limpiar los filtros de búsqueda.
              </p>
            </div>
          ) : (
            <div
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-lg mb-space-xl"
              id="catalog-container"
            >
              {filteredLibros.map((libro) => (
                <BookCard
                  key={libro.id}
                  libro={libro}
                  onVender={(book) => setSelectedBookForSale(book)}
                />
              ))}
            </div>
          )}

          {/* Modal de Venta */}
          {selectedBookForSale && (
            <SaleDialog
              libro={selectedBookForSale}
              isOpen={Boolean(selectedBookForSale)}
              onClose={() => setSelectedBookForSale(null)}
              onSuccess={handleSaleSuccess}
            />
          )}
        </div>
      </div>
    </div>
  );
}
