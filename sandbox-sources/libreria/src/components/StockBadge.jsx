import React from 'react';

export default function StockBadge({ existencias }) {
  const stock = Number(existencias) || 0;

  if (stock <= 0) {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
        <span className="w-1.5 h-1.5 rounded-full bg-red-600"></span>
        Agotado
      </span>
    );
  }

  if (stock <= 5) {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-600"></span>
        Últimas {stock} un.
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
      <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
      En stock ({stock})
    </span>
  );
}
