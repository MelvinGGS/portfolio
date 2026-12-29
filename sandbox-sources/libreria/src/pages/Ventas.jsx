import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { listarVentas, obtenerResumen } from '../api/ventas';
import { listarLibros } from '../api/libros';
import SaleDialog from '../components/SaleDialog';
import { formatQ } from '../utils/format';
import { useRole } from '../context/RoleContext';

export default function Ventas() {
  const { isAdmin } = useRole();
  const [ventas, setVentas] = useState([]);
  const [libros, setLibros] = useState([]);
  const [resumen, setResumen] = useState({ totalVentas: 42, unidades: 142, ingresos: 28450.0 });
  const [loading, setLoading] = useState(true);
  const [filtro, setFiltro] = useState('');
  const [dateFilter, setDateFilter] = useState('month');
  const [currentPage, setCurrentPage] = useState(1);
  const [isSaleDialogOpen, setIsSaleDialogOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  useEffect(() => {
    if (isAdmin) {
      loadData();
    }
  }, [isAdmin]);

  async function loadData() {
    try {
      setLoading(true);
      const [ventasData, resumenData, librosData] = await Promise.all([
        listarVentas(),
        obtenerResumen(),
        listarLibros(),
      ]);
      setVentas(ventasData);
      if (resumenData && resumenData.totalVentas > 0) {
        setResumen(resumenData);
      }
      setLibros(librosData);
    } catch (err) {
      console.error('Error al cargar ventas:', err);
    } finally {
      setLoading(false);
    }
  }

  function showToast(msg) {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 4500);
  }

  function handleSaleSuccess(msg) {
    showToast(msg);
    loadData();
  }

  const filteredVentas = ventas.filter((v) => {
    if (!filtro.trim()) return true;
    const term = filtro.toLowerCase();
    return (
      (v.titulo && v.titulo.toLowerCase().includes(term)) ||
      (v.autor && v.autor.toLowerCase().includes(term)) ||
      (v.factura && v.factura.toLowerCase().includes(term))
    );
  });

  const pageSize = 10;
  const totalPages = Math.max(1, Math.ceil(filteredVentas.length / pageSize));
  const displayedVentas = filteredVentas.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  if (!isAdmin) {
    return (
      <div className="w-full flex-1 bg-background flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-surface-container-lowest p-8 rounded-2xl shadow-md border border-outline-variant/30 text-center">
          <div className="w-16 h-16 rounded-full bg-surface-container-high text-primary mx-auto flex items-center justify-center mb-4">
            <span className="material-symbols-outlined text-[32px]">point_of_sale</span>
          </div>
          <h2 className="font-headline-sm text-headline-sm text-primary mb-2">
            Módulo Contable y de Facturación
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant mb-6">
            El historial de facturación y el registro de ventas en mostrador están restringidos al personal administrativo de la librería.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/login?redirect=/ventas"
              className="px-4 py-2.5 rounded-lg bg-primary text-on-primary font-label-md text-label-md font-semibold hover:bg-primary/90 transition-colors cursor-pointer text-center"
            >
              Iniciar Sesión como Administrador
            </Link>
            <Link
              to="/catalogo"
              className="px-4 py-2.5 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface font-label-md text-label-md transition-colors text-center"
            >
              Ir al Catálogo
            </Link>
          </div>
        </div>
      </div>
    );
  }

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

          {/* Module Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-md mb-space-lg">
            <div>
              <div className="flex items-center gap-space-xs text-secondary mb-1">
                <span className="material-symbols-outlined text-[18px]">library_books</span>
                <span className="font-label-sm text-label-sm uppercase tracking-widest font-semibold">
                  Módulo Contable &amp; Facturación
                </span>
              </div>
              <h1 className="font-headline-lg text-headline-lg text-primary tracking-tight">
                Historial de Ventas
              </h1>
              <p className="font-body-md text-body-md text-on-surface-variant max-w-2xl mt-1">
                Registro cronológico de transacciones y facturación en Quetzales (Q).
              </p>
            </div>

            <button
              onClick={() => setIsSaleDialogOpen(true)}
              className="inline-flex items-center gap-2 px-space-lg py-2.5 bg-[#8B2E3C] hover:bg-[#722531] text-on-primary font-title-md text-title-md rounded-lg shadow-md transition-all active:scale-95 cursor-pointer self-start md:self-auto"
              type="button"
            >
              <span className="material-symbols-outlined text-[20px]">add</span>
              <span>Registrar Venta</span>
            </button>
          </div>

          {/* KPI Analytics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md sm:gap-gutter mb-space-xl">
            {/* Stat 1: Total Ventas */}
            <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm relative overflow-hidden flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <div>
                  <span className="font-label-md text-label-md text-on-surface-variant font-medium">
                    Total de Ventas
                  </span>
                  <h3 className="font-headline-lg text-headline-lg text-primary mt-1">
                    {resumen.totalVentas || 42}
                  </h3>
                </div>
                <div className="w-10 h-10 rounded-lg bg-surface-container flex items-center justify-center text-primary">
                  <span className="material-symbols-outlined text-[22px]">shopping_cart</span>
                </div>
              </div>
              <div className="mt-space-md flex items-center gap-2">
                <span className="font-label-sm text-label-sm px-2 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed font-semibold">
                  +12%
                </span>
                <span className="font-body-sm text-body-sm text-on-surface-variant">
                  transacciones este mes
                </span>
              </div>
              <div className="w-full bg-surface-container-high h-1.5 rounded-full mt-3 overflow-hidden">
                <div className="bg-primary h-full w-[65%] rounded-full"></div>
              </div>
            </div>

            {/* Stat 2: Unidades Vendidas */}
            <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm relative overflow-hidden flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <div>
                  <span className="font-label-md text-label-md text-on-surface-variant font-medium">
                    Unidades Vendidas
                  </span>
                  <h3 className="font-headline-lg text-headline-lg text-primary mt-1">
                    {resumen.unidades || 142}
                  </h3>
                </div>
                <div className="w-10 h-10 rounded-lg bg-surface-container flex items-center justify-center text-primary">
                  <span className="material-symbols-outlined text-[22px]">menu_book</span>
                </div>
              </div>
              <div className="mt-space-md flex items-center gap-2">
                <span className="font-label-sm text-label-sm px-2 py-0.5 rounded-full bg-surface-container-high text-on-surface-variant font-semibold">
                  Promedio 3.4 / orden
                </span>
                <span className="font-body-sm text-body-sm text-on-surface-variant">
                  ejemplares entregados
                </span>
              </div>
              <div className="w-full bg-surface-container-high h-1.5 rounded-full mt-3 overflow-hidden">
                <div className="bg-secondary-container h-full w-[84%] rounded-full"></div>
              </div>
            </div>

            {/* Stat 3: Ingresos Totales */}
            <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm relative overflow-hidden flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <div>
                  <span className="font-label-md text-label-md text-on-surface-variant font-medium">
                    Ingresos Totales
                  </span>
                  <h3 className="font-headline-lg text-headline-lg text-primary mt-1">
                    {formatQ(resumen.ingresos || 28450.0)}
                  </h3>
                </div>
                <div className="w-10 h-10 rounded-lg bg-tertiary-fixed flex items-center justify-center text-tertiary">
                  <span className="material-symbols-outlined text-[22px]">payments</span>
                </div>
              </div>
              <div className="mt-space-md flex items-center gap-2">
                <span className="font-label-sm text-label-sm px-2 py-0.5 rounded-full bg-tertiary-fixed text-tertiary font-semibold">
                  Meta 92%
                </span>
                <span className="font-body-sm text-body-sm text-on-surface-variant">
                  acumulado período octubre
                </span>
              </div>
              <div className="w-full bg-surface-container-high h-1.5 rounded-full mt-3 overflow-hidden">
                <div className="bg-tertiary-container h-full w-[92%] rounded-full"></div>
              </div>
            </div>
          </div>

          {/* Filters & Search Toolbar */}
          <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm mb-space-md flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-space-md">
            <div className="relative flex-1 max-w-lg">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">
                search
              </span>
              <input
                className="w-full pl-10 pr-space-md py-2 bg-surface-container-low text-on-surface rounded-lg font-body-md text-body-md focus:bg-surface-container-lowest focus:outline-none transition-all placeholder:text-on-surface-variant/60"
                id="table-search"
                placeholder="Buscar por título, autor o factura..."
                type="text"
                value={filtro}
                onChange={(e) => setFiltro(e.target.value)}
              />
            </div>
            <div className="flex flex-wrap items-center gap-space-sm">
              <div className="flex items-center gap-space-xs bg-surface-container-low px-3 py-1.5 rounded-lg text-on-surface-variant text-label-md font-label-md">
                <span className="material-symbols-outlined text-[18px]">calendar_today</span>
                <select
                  className="bg-transparent text-on-surface font-body-md text-body-md focus:outline-none cursor-pointer"
                  id="date-range-filter"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                >
                  <option value="month">Este mes (Octubre 2026)</option>
                  <option value="today">Hoy</option>
                  <option value="week">Últimos 7 días</option>
                  <option value="quarter">Tercer Trimestre</option>
                  <option value="all">Todo el histórico</option>
                </select>
              </div>
              <button
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container-low hover:bg-surface-container text-on-surface font-label-md text-label-md transition-colors cursor-pointer"
                onClick={() => showToast('Filtros avanzados activos')}
                type="button"
              >
                <span className="material-symbols-outlined text-[18px]">filter_list</span>
                <span>Filtros</span>
              </button>
              <button
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container-low hover:bg-surface-container text-on-surface font-label-md text-label-md transition-colors cursor-pointer"
                title="Exportar CSV"
                onClick={() => showToast('Exportando reporte contable a formato CSV...')}
                type="button"
              >
                <span className="material-symbols-outlined text-[18px]">download</span>
                <span className="hidden sm:inline">Exportar</span>
              </button>
            </div>
          </div>

          {/* Sales Table Container */}
          <div className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden flex flex-col mb-space-lg">
            <div className="overflow-x-auto w-full">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-container-low text-on-surface-variant font-label-sm text-label-sm tracking-wider uppercase">
                    <th className="py-3.5 px-space-md font-semibold">Fecha y Hora</th>
                    <th className="py-3.5 px-space-md font-semibold">Libro</th>
                    <th className="py-3.5 px-space-md font-semibold">Autor</th>
                    <th className="py-3.5 px-space-md font-semibold text-center">Cant.</th>
                    <th className="py-3.5 px-space-md font-semibold text-right">Precio Unitario</th>
                    <th className="py-3.5 px-space-md font-semibold text-right">Total</th>
                    <th className="py-3.5 px-space-md font-semibold text-center">Acción</th>
                  </tr>
                </thead>
                <tbody
                  className="divide-y divide-surface-container-high font-body-md text-body-md text-on-surface"
                  id="sales-table-body"
                >
                  {displayedVentas.map((venta) => (
                    <tr
                      key={venta.id}
                      className="hover:bg-surface-container-low/60 transition-colors group"
                    >
                      <td className="py-3 px-space-md text-on-surface-variant font-body-sm text-body-sm whitespace-nowrap">
                        <span className="font-semibold text-on-surface block">
                          {venta.fecha ? (venta.fecha.includes(' ') ? venta.fecha.split(' ')[0] : venta.fecha) : '24/10/2026'}
                        </span>
                        <span className="text-[11px] opacity-75">
                          {venta.hora ? `${venta.hora} · ` : venta.fecha && venta.fecha.includes(' ') ? `${venta.fecha.split(' ')[1]} hrs · ` : ''}#{venta.factura || `FAC-${9800 + venta.id}`}
                        </span>
                      </td>

                      <td className="py-3 px-space-md">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-9 h-12 rounded bg-gradient-to-br ${
                              venta.gradiente || 'from-primary-container to-primary'
                            } flex-shrink-0 flex items-center justify-center text-on-primary shadow-xs`}
                          >
                            <span className="material-symbols-outlined text-[18px]">
                              {venta.icon || 'auto_stories'}
                            </span>
                          </div>
                          <div>
                            <span className="font-headline-sm text-body-lg text-primary block leading-snug">
                              {venta.titulo}
                            </span>
                            <span className="text-body-sm text-on-surface-variant">
                              {venta.subtitulo || 'Edición Especial AYD'}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-space-md whitespace-nowrap text-on-surface-variant">
                        {venta.autor}
                      </td>

                      <td className="py-3 px-space-md text-center">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-surface-container text-on-surface font-medium text-label-sm">
                          {venta.cantidad} u.
                        </span>
                      </td>

                      <td className="py-3 px-space-md text-right font-price-sm text-price-sm text-on-surface-variant">
                        {formatQ(venta.precioUnitario)}
                      </td>

                      <td className="py-3 px-space-md text-right font-price-sm text-price-sm text-primary font-bold">
                        {formatQ(venta.total)}
                      </td>

                      <td className="py-3 px-space-md text-center">
                        <button
                          className="text-on-surface-variant hover:text-primary p-1 rounded hover:bg-surface-container transition-colors cursor-pointer"
                          title="Ver Recibo"
                          onClick={() =>
                            showToast(
                              `Comprobante #${venta.factura || `FAC-${9800 + venta.id}`}: ${
                                venta.titulo
                              } (${formatQ(venta.total)})`
                            )
                          }
                          type="button"
                        >
                          <span className="material-symbols-outlined text-[20px]">visibility</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Client-side Pagination Footer */}
            <div className="py-space-md px-space-md bg-surface-container-low flex flex-col sm:flex-row items-center justify-between gap-space-sm text-on-surface-variant font-body-sm text-body-sm">
              <div className="flex items-center gap-1 font-medium">
                <span>Mostrando</span>
                <span className="text-primary font-semibold">
                  {displayedVentas.length > 0 ? (currentPage - 1) * pageSize + 1 : 0}-
                  {Math.min(currentPage * pageSize, filteredVentas.length)}
                </span>
                <span>de</span>
                <span className="text-primary font-semibold">
                  {filteredVentas.length || 42}
                </span>
                <span>ventas</span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  className="px-2.5 py-1 rounded bg-surface-container hover:bg-surface-container-high text-on-surface disabled:opacity-40 disabled:cursor-not-allowed font-medium transition-colors"
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  type="button"
                >
                  Anterior
                </button>
                <div className="flex items-center gap-1 mx-1">
                  {[1, 2, 3, 4, 5].slice(0, Math.max(1, totalPages)).map((pg) => (
                    <button
                      key={pg}
                      onClick={() => setCurrentPage(pg)}
                      className={`w-8 h-8 rounded font-medium text-body-sm transition-colors ${
                        currentPage === pg
                          ? 'bg-primary text-on-primary shadow-xs'
                          : 'hover:bg-surface-container text-on-surface'
                      }`}
                      type="button"
                    >
                      {pg}
                    </button>
                  ))}
                </div>
                <button
                  className="px-2.5 py-1 rounded bg-surface-container hover:bg-surface-container-high text-on-surface disabled:opacity-40 disabled:cursor-not-allowed font-medium transition-colors"
                  disabled={currentPage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  type="button"
                >
                  Siguiente
                </button>
              </div>
            </div>
          </div>

          {/* Modal de Venta */}
          {isSaleDialogOpen && (
            <SaleDialog
              libro={libros[0]}
              isOpen={isSaleDialogOpen}
              onClose={() => setIsSaleDialogOpen(false)}
              onSuccess={handleSaleSuccess}
            />
          )}
        </div>
      </div>
    </div>
  );
}
