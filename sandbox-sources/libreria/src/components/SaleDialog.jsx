import React, { useState, useEffect } from 'react';
import { formatQ } from '../utils/format';
import { registrarVenta } from '../api/ventas';
import { descontarExistencias, listarLibros } from '../api/libros';
import { useRole } from '../context/RoleContext';

export default function SaleDialog({
  libro: initialLibro,
  isOpen,
  onClose,
  onSuccess,
}) {
  const { isAdmin } = useRole();
  const [librosList, setLibrosList] = useState([]);
  const [selectedLibro, setSelectedLibro] = useState(initialLibro || null);
  const [cantidad, setCantidad] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (initialLibro) {
      setSelectedLibro(initialLibro);
    } else {
      listarLibros().then((list) => {
        setLibrosList(list);
        if (list.length > 0 && !selectedLibro) {
          setSelectedLibro(list[0]);
        }
      });
    }
  }, [initialLibro]);

  if (!isOpen || !selectedLibro) return null;

  const maxStock = Math.max(1, selectedLibro.existencias || 0);
  const precioUnitario = Number(selectedLibro.precio) || 0;
  const total = precioUnitario * cantidad;
  const subtotal = total / 1.12;
  const iva = total - subtotal;

  async function handleConfirm(e) {
    e.preventDefault();
    if (cantidad < 1 || cantidad > selectedLibro.existencias) {
      setError(`La cantidad debe estar entre 1 y ${selectedLibro.existencias}`);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // 1. Registrar venta en servicio de ventas
      await registrarVenta({
        libroId: selectedLibro.id,
        titulo: selectedLibro.titulo,
        autor: selectedLibro.autor,
        precioUnitario,
        cantidad,
      });

      // 2. Descontar existencias en servicio de libros
      await descontarExistencias(selectedLibro.id, cantidad);

      if (onSuccess) {
        onSuccess(
          `Venta registrada: ${cantidad} ejemplares de "${selectedLibro.titulo}" por ${formatQ(
            total
          )}`
        );
      }
      onClose();
    } catch (err) {
      setError(err.message || 'Error al procesar la venta');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-primary-container/40 backdrop-blur-xs flex items-center justify-center p-4 transition-opacity duration-200">
      <div className="bg-surface-container-lowest w-full max-w-lg rounded-xl shadow-xl overflow-hidden transform transition-all animate-fadeIn">
        {/* Modal Header */}
        <div className="bg-surface-container-low px-space-lg py-space-md flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-tertiary text-[24px]">
              {isAdmin ? 'point_of_sale' : 'shopping_cart'}
            </span>
            <div>
              <h3 className="font-headline-sm text-headline-sm text-primary">
                {isAdmin ? 'Nueva Venta de Libros' : 'Comprar Ejemplar'}
              </h3>
              <span className="font-body-sm text-body-sm text-on-surface-variant">
                {isAdmin ? 'Facturación inmediata en mostrador' : 'Adquisición de libros del catálogo'}
              </span>
            </div>
          </div>
          <button
            aria-label="Cerrar modal"
            className="w-8 h-8 rounded-full flex items-center justify-center text-on-surface-variant hover:text-primary hover:bg-surface-container transition-colors cursor-pointer"
            onClick={onClose}
            type="button"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleConfirm} className="p-space-lg flex flex-col gap-space-md">
          {/* Book Selection */}
          <div>
            <label className="block font-title-md text-title-md text-primary mb-1.5" htmlFor="book-select">
              Seleccionar Libro <span className="text-tertiary">*</span>
            </label>
            <div className="relative">
              {librosList.length > 0 ? (
                <select
                  id="book-select"
                  value={selectedLibro.id}
                  onChange={(e) => {
                    const found = librosList.find((l) => l.id === parseInt(e.target.value, 10));
                    if (found) {
                      setSelectedLibro(found);
                      setCantidad(1);
                    }
                  }}
                  className="w-full pl-3 pr-9 py-2.5 bg-surface-container-low text-on-surface rounded-lg font-body-md text-body-md focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/20 focus:outline-none appearance-none cursor-pointer"
                >
                  {librosList.map((l) => (
                    <option key={l.id} value={l.id} disabled={l.existencias <= 0}>
                      {l.titulo} - {l.autor} (Existencias: {l.existencias} | {formatQ(l.precio)})
                    </option>
                  ))}
                </select>
              ) : (
                <div className="w-full px-3 py-2.5 bg-surface-container-low text-primary font-body-md text-body-md rounded-lg">
                  {selectedLibro.titulo} - {selectedLibro.autor} (Existencias: {selectedLibro.existencias})
                </div>
              )}
              <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none text-[20px]">
                unfold_more
              </span>
            </div>
            <p className="font-body-sm text-body-sm text-secondary mt-1 flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px]">inventory_2</span>
              <span>Stock disponible verificado en bodega central.</span>
            </p>
          </div>

          {/* Quantity Stepper */}
          <div>
            <label className="block font-title-md text-title-md text-primary mb-1.5">
              Cantidad de Ejemplares
            </label>
            <div className="flex items-center gap-space-sm">
              <button
                type="button"
                onClick={() => setCantidad(Math.max(1, cantidad - 1))}
                disabled={cantidad <= 1}
                className="w-10 h-10 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface flex items-center justify-center transition-colors cursor-pointer select-none disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <span className="material-symbols-outlined text-[20px]">remove</span>
              </button>
              <div className="relative w-20">
                <input
                  type="number"
                  min="1"
                  max={selectedLibro.existencias}
                  value={cantidad}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    if (!isNaN(val)) {
                      setCantidad(Math.min(selectedLibro.existencias, Math.max(1, val)));
                    }
                  }}
                  className="w-full text-center py-2 bg-surface-container-low text-primary font-headline-sm text-headline-sm rounded-lg focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={() => setCantidad(Math.min(selectedLibro.existencias, cantidad + 1))}
                disabled={cantidad >= selectedLibro.existencias}
                className="w-10 h-10 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface flex items-center justify-center transition-colors cursor-pointer select-none disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <span className="material-symbols-outlined text-[20px]">add</span>
              </button>
              <span className="font-body-sm text-body-sm text-on-surface-variant ml-2">
                (Máximo {selectedLibro.existencias} unidades disponibles)
              </span>
            </div>
          </div>

          {/* Live Calculation Summary Card */}
          <div className="bg-surface-container-low p-space-md rounded-lg flex flex-col gap-2 mt-1">
            <div className="flex justify-between items-center text-on-surface-variant font-body-sm text-body-sm">
              <span>Precio Base Unitario:</span>
              <span className="font-medium text-on-surface">{formatQ(precioUnitario)}</span>
            </div>
            <div className="flex justify-between items-center text-on-surface-variant font-body-sm text-body-sm">
              <span>Subtotal ({cantidad} unidades):</span>
              <span className="font-medium text-on-surface">{formatQ(subtotal)}</span>
            </div>
            <div className="flex justify-between items-center text-on-surface-variant font-body-sm text-body-sm">
              <span>IVA incluido (12%):</span>
              <span className="font-medium text-on-surface">{formatQ(iva)}</span>
            </div>
            <div className="h-px bg-surface-container-highest my-1"></div>
            <div className="flex justify-between items-baseline">
              <span className="font-title-md text-title-md text-primary font-semibold">
                Total a Pagar:
              </span>
              <div className="text-right">
                <span className="font-price-lg text-price-lg text-tertiary font-bold">
                  {formatQ(total)}
                </span>
                <span className="block text-[11px] text-on-surface-variant uppercase tracking-wider">
                  Moneda Nacional (GTQ)
                </span>
              </div>
            </div>
          </div>

          {error && (
            <div className="p-2.5 rounded-lg bg-error-container text-error text-xs flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px]">error</span>
              <span>{error}</span>
            </div>
          )}

          {/* Modal Actions */}
          <div className="flex items-center justify-end gap-space-sm pt-space-xs mt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-space-md py-2 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container font-body-md text-body-md transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading || selectedLibro.existencias <= 0}
              className="inline-flex items-center gap-1.5 px-space-md py-2 rounded-lg bg-tertiary-container hover:bg-tertiary text-on-tertiary font-title-md text-title-md shadow-sm transition-all duration-150 active:scale-95 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className="material-symbols-outlined text-[18px]">check_circle</span>
              <span>{loading ? 'Procesando...' : isAdmin ? 'Confirmar Venta' : 'Confirmar Compra'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
