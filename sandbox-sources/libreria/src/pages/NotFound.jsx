import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="max-w-md mx-auto px-4 py-20 text-center my-auto">
      <div className="w-16 h-16 rounded-2xl bg-secondary-container/40 text-secondary flex items-center justify-center mx-auto mb-4">
        <span className="material-symbols-outlined text-[36px]">auto_stories</span>
      </div>
      <h1 className="font-serif text-3xl font-bold text-primary mb-2">404</h1>
      <h2 className="font-serif text-lg font-semibold text-primary mb-2">Página no encontrada</h2>
      <p className="text-xs text-on-surface-variant mb-6">
        La página que buscas no existe o ha sido movida dentro de nuestro acervo bibliográfico.
      </p>
      <Link
        to="/"
        className="px-5 py-2.5 text-xs font-semibold rounded-lg bg-primary hover:bg-primary-container text-white transition-colors inline-flex items-center gap-1.5"
      >
        <span className="material-symbols-outlined text-[16px]">home</span>
        <span>Volver al Inicio</span>
      </Link>
    </div>
  );
}
