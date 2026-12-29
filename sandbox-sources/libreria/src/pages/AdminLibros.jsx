import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { listarLibros, crearLibro, actualizarLibro, eliminarLibro } from '../api/libros';
import BookModal from '../components/BookModal';
import ConfirmDialog from '../components/ConfirmDialog';
import { formatQ } from '../utils/format';
import { useRole } from '../context/RoleContext';

export default function AdminLibros() {
  const { isAdmin } = useRole();
  const [libros, setLibros] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtro, setFiltro] = useState('');
  const [editingLibro, setEditingLibro] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deletingLibro, setDeletingLibro] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  useEffect(() => {
    if (isAdmin) {
      loadLibros();
    }
  }, [isAdmin]);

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

  async function handleSave(data) {
    if (editingLibro) {
      await actualizarLibro(editingLibro.id, data);
      setToastMessage(`Libro "${data.titulo}" actualizado correctamente`);
    } else {
      await crearLibro(data);
      setToastMessage(`Libro "${data.titulo}" creado exitosamente`);
    }
    loadLibros();
  }

  async function handleDelete() {
    if (!deletingLibro) return;
    try {
      await eliminarLibro(deletingLibro.id);
      setToastMessage(`Libro "${deletingLibro.titulo}" eliminado`);
      setDeletingLibro(null);
      loadLibros();
    } catch (err) {
      alert(err.message || 'Error al eliminar');
    }
  }

  const filteredLibros = libros.filter((l) => {
    if (!filtro.trim()) return true;
    const term = filtro.toLowerCase();
    return (
      (l.titulo && l.titulo.toLowerCase().includes(term)) ||
      (l.autor && l.autor.toLowerCase().includes(term))
    );
  });

  if (!isAdmin) {
    return (
      <div className="w-full flex-1 bg-background flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-surface-container-lowest p-8 rounded-2xl shadow-md border border-outline-variant/30 text-center">
          <div className="w-16 h-16 rounded-full bg-surface-container-high text-primary mx-auto flex items-center justify-center mb-4">
            <span className="material-symbols-outlined text-[32px]">admin_panel_settings</span>
          </div>
          <h2 className="font-headline-sm text-headline-sm text-primary mb-2">
            Módulo Exclusivo para Administradores
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant mb-6">
            La gestión del catálogo (crear libros, modificar existencias, actualizar precios y eliminar títulos) está reservada al personal administrativo.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/login?redirect=/admin/libros"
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
          {/* Toast notificador */}
          {toastMessage && (
            <div className="fixed top-20 right-4 sm:right-6 z-50 flex items-center gap-space-sm bg-surface-container-lowest text-on-surface px-space-md py-space-sm rounded-lg shadow-xl border-l-4 border-secondary pointer-events-auto transition-all animate-fadeIn">
              <span className="material-symbols-outlined text-secondary text-[20px]">
                check_circle
              </span>
              <span className="font-body-sm text-body-sm font-medium">{toastMessage}</span>
              <button
                onClick={() => setToastMessage(null)}
                className="ml-space-sm text-outline hover:text-on-surface"
                type="button"
              >
                <span className="material-symbols-outlined text-[16px]">close</span>
              </button>
            </div>
          )}

          {/* Header */}
          <div className="mb-space-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-fixed text-primary font-label-sm text-label-sm font-semibold mb-2">
                <span className="material-symbols-outlined text-[16px]">admin_panel_settings</span>
                <span>Personal Administrativo</span>
              </div>
              <h1 className="font-headline-lg text-headline-lg text-primary tracking-tight">
                Gestión de Catálogo
              </h1>
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                Crea, actualiza precios, modifica inventario o elimina obras del catálogo.
              </p>
            </div>

            <button
              onClick={() => {
                setEditingLibro(null);
                setIsModalOpen(true);
              }}
              className="px-5 py-2.5 rounded-lg bg-primary hover:bg-primary-container text-on-primary font-title-md text-title-md flex items-center gap-2 shadow-md transition-all active:scale-95 self-start sm:self-auto cursor-pointer"
              type="button"
            >
              <span className="material-symbols-outlined text-[18px]">add</span>
              <span>Nuevo Libro</span>
            </button>
          </div>

          {/* Tabla con buscador */}
          <div className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden">
            <div className="p-space-md bg-surface-container-low flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="relative w-full sm:w-80">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-[18px] text-outline">
                  search
                </span>
                <input
                  type="text"
                  value={filtro}
                  onChange={(e) => setFiltro(e.target.value)}
                  placeholder="Buscar por título o autor..."
                  className="w-full pl-9 pr-3 py-2 font-body-sm text-body-sm rounded-lg bg-surface-container-lowest text-on-surface placeholder:text-outline focus:outline-none"
                />
              </div>
              <span className="font-label-sm text-label-sm text-outline">
                {filteredLibros.length} de {libros.length} libros listados
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left font-body-sm text-body-sm">
                <thead className="bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm uppercase tracking-wider">
                  <tr>
                    <th className="px-4 py-3">ID</th>
                    <th className="px-4 py-3">Obra</th>
                    <th className="px-4 py-3">Categoría</th>
                    <th className="px-4 py-3 text-right">Precio</th>
                    <th className="px-4 py-3 text-center">Existencias</th>
                    <th className="px-4 py-3 text-center">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-container-high font-body-md text-body-md text-on-surface">
                  {loading ? (
                    <tr>
                      <td colSpan="6" className="text-center py-8 text-outline">
                        Cargando catálogo...
                      </td>
                    </tr>
                  ) : filteredLibros.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="text-center py-8 text-outline">
                        No hay libros que coincidan.
                      </td>
                    </tr>
                  ) : (
                    filteredLibros.map((libro) => (
                      <tr
                        key={libro.id}
                        className="hover:bg-surface-container-low/60 transition-colors"
                      >
                        <td className="px-4 py-3 text-outline font-mono text-xs">#{libro.id}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-9 h-12 rounded bg-gradient-to-br ${
                                libro.gradiente || 'from-primary-container to-primary'
                              } hidden sm:flex items-center justify-center text-on-primary font-bold text-xs shadow-xs`}
                            >
                              {libro.monograma || libro.titulo.slice(0, 2).toUpperCase()}
                            </div>
                            <div>
                              <p className="font-headline-sm text-title-md text-primary leading-snug">
                                {libro.titulo}
                              </p>
                              <p className="font-body-sm text-body-sm text-on-surface-variant">
                                {libro.autor}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 capitalize text-on-surface-variant">
                          {libro.categoria || 'literatura'}
                        </td>
                        <td className="px-4 py-3 text-right font-price-sm text-price-sm text-primary font-bold">
                          {formatQ(libro.precio)}
                        </td>
                        <td className="px-4 py-3 text-center">
                          {libro.existencias <= 0 ? (
                            <span className="px-2 py-0.5 rounded-full text-label-sm font-semibold bg-[#FED7D7] text-[#C53030]">
                              Agotado
                            </span>
                          ) : libro.existencias <= 4 ? (
                            <span className="px-2 py-0.5 rounded-full text-label-sm font-semibold bg-[#FEFCBF] text-[#975A16]">
                              Últimas {libro.existencias}
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full text-label-sm font-semibold bg-[#E6F4EA] text-[#2F855A]">
                              {libro.existencias} uds
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <div className="inline-flex items-center gap-1">
                            <button
                              onClick={() => {
                                setEditingLibro(libro);
                                setIsModalOpen(true);
                              }}
                              className="p-1.5 text-outline hover:text-primary rounded-md hover:bg-surface-container transition-colors cursor-pointer"
                              title="Editar libro"
                              type="button"
                            >
                              <span className="material-symbols-outlined text-[18px]">edit</span>
                            </button>
                            <button
                              onClick={() => setDeletingLibro(libro)}
                              className="p-1.5 text-outline hover:text-error rounded-md hover:bg-error-container transition-colors cursor-pointer"
                              title="Eliminar libro"
                              type="button"
                            >
                              <span className="material-symbols-outlined text-[18px]">delete</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <BookModal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            onSave={handleSave}
            libro={editingLibro}
          />

          <ConfirmDialog
            isOpen={Boolean(deletingLibro)}
            onClose={() => setDeletingLibro(null)}
            onConfirm={handleDelete}
            titulo="¿Eliminar libro del catálogo?"
            mensaje={`Se eliminará "${deletingLibro?.titulo}" permanentemente del inventario.`}
          />
        </div>
      </div>
    </div>
  );
}
