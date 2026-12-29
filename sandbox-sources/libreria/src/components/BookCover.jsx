import React from 'react';
import { getCoverPalette, getInitials } from '../utils/format';

export default function BookCover({ titulo, autor, className = 'w-24 h-36' }) {
  const palette = getCoverPalette(titulo);
  const initials = getInitials(titulo);

  return (
    <div
      className={`relative rounded-lg shadow-md overflow-hidden flex flex-col justify-between p-2 sm:p-3 bg-gradient-to-br ${palette.bg} select-none shrink-0 ${className}`}
    >
      {/* Detalle visual de lomo de libro */}
      <div className="absolute top-0 bottom-0 left-0 w-1.5 bg-black/20 border-r border-white/10" />

      {/* Iniciales / monograma central */}
      <div className="flex items-center justify-between">
        <span className="material-symbols-outlined text-[16px] opacity-40 text-white">menu_book</span>
        <span className={`text-[11px] font-bold tracking-widest ${palette.accent}`}>AYD</span>
      </div>

      <div className="text-center my-auto px-1">
        <span className={`font-serif text-lg sm:text-xl font-bold tracking-wider leading-none block ${palette.accent}`}>
          {initials}
        </span>
      </div>

      <div className="text-center">
        <p className={`font-serif text-[10px] font-semibold leading-tight line-clamp-1 ${palette.text}`}>
          {titulo}
        </p>
        <p className="text-[8px] opacity-70 truncate text-white/80">
          {autor}
        </p>
      </div>
    </div>
  );
}
