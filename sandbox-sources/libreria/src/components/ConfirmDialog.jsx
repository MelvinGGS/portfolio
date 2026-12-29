import React from 'react';

export default function ConfirmDialog({ isOpen, onClose, onConfirm, titulo, mensaje }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
      <div className="bg-surface-container-lowest rounded-2xl shadow-2xl border border-[#e5e2dd] max-w-sm w-full p-5 text-center">
        <div className="w-12 h-12 rounded-full bg-red-100 text-red-700 flex items-center justify-center mx-auto mb-3">
          <span className="material-symbols-outlined text-[26px]">warning</span>
        </div>
        <h3 className="font-serif text-lg font-bold text-primary mb-1">
          {titulo || '¿Estás seguro?'}
        </h3>
        <p className="text-xs text-on-surface-variant mb-5">
          {mensaje || 'Esta acción no se puede deshacer.'}
        </p>
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-outline hover:text-on-surface transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={onConfirm}
            className="px-5 py-2 text-xs font-semibold rounded-lg bg-red-600 hover:bg-red-700 text-white shadow-md active:scale-95"
          >
            Sí, eliminar
          </button>
        </div>
      </div>
    </div>
  );
}
