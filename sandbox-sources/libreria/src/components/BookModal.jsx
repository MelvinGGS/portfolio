import React, { useState, useEffect } from 'react';

export default function BookModal({ isOpen, onClose, onSave, libro }) {
  const isEditing = Boolean(libro);

  const [formData, setFormData] = useState({
    titulo: '',
    autor: '',
    precio: '',
    existencias: '',
    categoria: 'literatura',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (libro) {
      setFormData({
        titulo: libro.titulo || '',
        autor: libro.autor || '',
        precio: String(libro.precio || ''),
        existencias: String(libro.existencias || ''),
        categoria: libro.categoria || 'literatura',
      });
    } else {
      setFormData({
        titulo: '',
        autor: '',
        precio: '',
        existencias: '',
        categoria: 'literatura',
      });
    }
    setErrors({});
  }, [libro, isOpen]);

  if (!isOpen) return null;

  function validate() {
    const errs = {};
    if (!formData.titulo.trim()) errs.titulo = 'El título es obligatorio';
    if (!formData.autor.trim()) errs.autor = 'El autor es obligatorio';
    const precioNum = parseFloat(formData.precio);
    if (isNaN(precioNum) || precioNum <= 0) errs.precio = 'El precio debe ser un número mayor a 0';
    const stockNum = parseInt(formData.existencias, 10);
    if (isNaN(stockNum) || stockNum < 0) errs.existencias = 'Las existencias deben ser un entero mayor o igual a 0';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;

    try {
      setLoading(true);
      await onSave({
        ...formData,
        precio: parseFloat(formData.precio),
        existencias: parseInt(formData.existencias, 10),
      });
      onClose();
    } catch (err) {
      setErrors({ form: err.message || 'Error al guardar el libro' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
      <div className="bg-surface-container-lowest rounded-2xl shadow-2xl border border-[#e5e2dd] max-w-lg w-full p-6">
        <div className="flex items-center justify-between pb-3 border-b border-[#f0ede9]">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-[22px]">
              {isEditing ? 'edit_square' : 'add_box'}
            </span>
            <h3 className="font-serif text-lg font-bold text-primary">
              {isEditing ? 'Editar Libro' : 'Nuevo Libro'}
            </h3>
          </div>
          <button onClick={onClose} className="text-outline hover:text-on-surface p-1 rounded-lg">
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          {errors.form && (
            <div className="p-2.5 rounded-lg bg-red-50 text-red-700 text-xs flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px]">error</span>
              <span>{errors.form}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-primary uppercase tracking-wider mb-1">
              Título del Libro *
            </label>
            <input
              type="text"
              value={formData.titulo}
              onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
              className={`w-full px-3 py-2 text-sm rounded-lg border ${
                errors.titulo ? 'border-red-500 bg-red-50/20' : 'border-[#c4c6cf]'
              } focus:outline-none focus:ring-2 focus:ring-primary/20`}
              placeholder="Ej. El Señor Presidente"
            />
            {errors.titulo && <p className="text-[11px] text-red-600 mt-0.5">{errors.titulo}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-primary uppercase tracking-wider mb-1">
              Autor *
            </label>
            <input
              type="text"
              value={formData.autor}
              onChange={(e) => setFormData({ ...formData, autor: e.target.value })}
              className={`w-full px-3 py-2 text-sm rounded-lg border ${
                errors.autor ? 'border-red-500 bg-red-50/20' : 'border-[#c4c6cf]'
              } focus:outline-none focus:ring-2 focus:ring-primary/20`}
              placeholder="Ej. Miguel Ángel Asturias"
            />
            {errors.autor && <p className="text-[11px] text-red-600 mt-0.5">{errors.autor}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-primary uppercase tracking-wider mb-1">
                Precio (Q) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={formData.precio}
                onChange={(e) => setFormData({ ...formData, precio: e.target.value })}
                className={`w-full px-3 py-2 text-sm rounded-lg border ${
                  errors.precio ? 'border-red-500 bg-red-50/20' : 'border-[#c4c6cf]'
                } focus:outline-none focus:ring-2 focus:ring-primary/20`}
                placeholder="Ej. 150.00"
              />
              {errors.precio && <p className="text-[11px] text-red-600 mt-0.5">{errors.precio}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-primary uppercase tracking-wider mb-1">
                Existencias *
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={formData.existencias}
                onChange={(e) => setFormData({ ...formData, existencias: e.target.value })}
                className={`w-full px-3 py-2 text-sm rounded-lg border ${
                  errors.existencias ? 'border-red-500 bg-red-50/20' : 'border-[#c4c6cf]'
                } focus:outline-none focus:ring-2 focus:ring-primary/20`}
                placeholder="Ej. 10"
              />
              {errors.existencias && <p className="text-[11px] text-red-600 mt-0.5">{errors.existencias}</p>}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-primary uppercase tracking-wider mb-1">
              Categoría
            </label>
            <select
              value={formData.categoria}
              onChange={(e) => setFormData({ ...formData, categoria: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#c4c6cf] bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="literatura">Literatura Latinoamericana</option>
              <option value="clasicos">Clásicos Universales</option>
              <option value="ingenieria">Ingeniería & Software</option>
            </select>
          </div>

          <div className="pt-3 border-t border-[#f0ede9] flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 text-xs font-semibold text-outline hover:text-on-surface transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 text-xs font-semibold rounded-lg bg-primary hover:bg-primary-container text-white shadow-md active:scale-95 flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-[18px]">save</span>
              <span>{loading ? 'Guardando...' : isEditing ? 'Actualizar' : 'Crear Libro'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
