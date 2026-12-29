import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { formatQ } from '../utils/format';
import { useRole } from '../context/RoleContext';

export default function BookCard({ libro, onVender }) {
  const { isAdmin, isAuthenticated } = useRole();
  const navigate = useNavigate();
  const isOutOfStock = libro.existencias <= 0;
  const isLowStock = libro.existencias > 0 && libro.existencias <= 4;

  const handleAction = () => {
    if (!isAuthenticated) {
      const currentPath = window.location.pathname + window.location.search;
      navigate(`/login?redirect=${encodeURIComponent(currentPath)}`);
      return;
    }
    if (onVender) {
      onVender(libro);
    }
  };

  return (
    <article
      className="book-card bg-surface-container-lowest rounded-xl shadow-sm hover:shadow-md transition-all duration-200 flex flex-col overflow-hidden group"
      data-author={libro.autor}
      data-price={libro.precio}
      data-stock={libro.existencias}
      data-title={libro.titulo}
    >
      {/* Tall Book Cover 2:3 */}
      <div
        className={`relative aspect-[2/3] w-full bg-gradient-to-br ${
          libro.gradiente || 'from-primary-container via-[#152e4d] to-primary'
        } p-6 flex flex-col justify-between text-on-primary overflow-hidden`}
      >
        <div className="absolute -right-8 -bottom-8 w-32 h-32 rounded-full bg-secondary-fixed/10 pointer-events-none blur-xl"></div>

        <div className="flex justify-between items-start z-10">
          <span className="font-label-sm text-label-sm tracking-widest uppercase text-secondary-fixed-dim font-bold">
            {libro.tag || 'AYD Editores'}
          </span>

          {isOutOfStock ? (
            <span className="px-2 py-0.5 rounded-full text-label-sm font-semibold bg-[#FED7D7] text-[#C53030]">
              Agotado
            </span>
          ) : isLowStock ? (
            <span className="px-2 py-0.5 rounded-full text-label-sm font-semibold bg-[#FEFCBF] text-[#975A16]">
              Últimas {libro.existencias} unidades
            </span>
          ) : (
            <span className="px-2 py-0.5 rounded-full text-label-sm font-semibold bg-[#2F855A]/20 text-[#2F855A] backdrop-blur-sm bg-white/90">
              En stock ({libro.existencias})
            </span>
          )}
        </div>

        <div className="my-auto text-center z-10">
          <span className="block font-headline-lg text-[44px] leading-none text-secondary-fixed-dim/40 font-bold mb-2">
            {libro.monograma || libro.titulo.slice(0, 2).toUpperCase()}
          </span>
          <p className="font-headline-sm text-headline-sm text-on-primary line-clamp-2">
            {libro.titulo}
          </p>
        </div>

        <div className="z-10 text-center">
          <p className="font-label-sm text-label-sm text-on-primary-container tracking-wider truncate">
            {libro.autor}
          </p>
        </div>
      </div>

      {/* Book Bottom Data & Actions */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <h2 className="font-headline-sm text-[17px] leading-snug text-primary line-clamp-2 mb-1 group-hover:text-secondary transition-colors">
            {libro.titulo}
          </h2>
          <p className="font-body-sm text-body-sm text-outline mb-3 truncate">
            {libro.autor}
          </p>
        </div>

        <div>
          <div className="flex items-baseline justify-between mb-3">
            <span className="font-price-lg text-price-lg text-primary">
              {formatQ(libro.precio)}
            </span>
            <span
              className={`font-label-sm text-label-sm font-semibold ${
                isOutOfStock
                  ? 'text-[#C53030]'
                  : isLowStock
                  ? 'text-[#975A16]'
                  : 'text-[#2F855A]'
              }`}
            >
              {isOutOfStock ? 'Sin stock' : `${libro.existencias} unidades`}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Link
              to={`/libros/${libro.id}`}
              className="px-3 py-2 rounded-lg bg-surface-container hover:bg-surface-container-high text-primary font-label-md text-label-md transition-colors flex items-center justify-center gap-1"
            >
              <span className="material-symbols-outlined text-[16px]">visibility</span>
              <span>Detalle</span>
            </Link>

            <button
              onClick={handleAction}
              disabled={isOutOfStock}
              className={`px-3 py-2 rounded-lg font-label-md text-label-md transition-all shadow-sm active:scale-95 flex items-center justify-center gap-1 ${
                isOutOfStock
                  ? 'bg-surface-variant text-outline cursor-not-allowed opacity-60'
                  : 'bg-[#8B2E3C] hover:bg-[#722531] text-on-primary'
              }`}
              type="button"
              title={
                isOutOfStock
                  ? 'Existencias no disponibles'
                  : isAdmin
                  ? 'Vender libro (Mostrador)'
                  : 'Comprar ejemplar'
              }
            >
              <span className="material-symbols-outlined text-[16px]">
                {isOutOfStock ? 'block' : isAdmin ? 'point_of_sale' : 'shopping_bag'}
              </span>
              <span>{isAdmin ? 'Vender' : 'Comprar'}</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
