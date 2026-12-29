import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { obtenerLibro } from '../api/libros';
import SaleDialog from '../components/SaleDialog';
import { formatQ } from '../utils/format';
import { useRole } from '../context/RoleContext';

export default function DetalleLibro() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin, isAuthenticated } = useRole();
  const [libro, setLibro] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSaleOpen, setIsSaleOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  useEffect(() => {
    loadLibro();
  }, [id]);

  async function loadLibro() {
    try {
      setLoading(true);
      setError(null);
      const data = await obtenerLibro(id);
      setLibro(data);
    } catch (err) {
      setError(err.message || 'Error al cargar el libro');
    } finally {
      setLoading(false);
    }
  }

  function showToast(msg) {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4500);
  }

  if (loading) {
    return (
      <div className="w-full flex-1 bg-background py-margin">
        <div className="max-w-4xl mx-auto px-margin-mobile sm:px-gutter animate-pulse">
          <div className="h-6 w-48 bg-surface-container-high rounded mb-6"></div>
          <div className="bg-surface-container-lowest p-8 rounded-2xl shadow-sm flex flex-col md:flex-row gap-8">
            <div className="w-48 h-72 bg-surface-container-high rounded-xl"></div>
            <div className="flex-1 space-y-4">
              <div className="h-8 bg-surface-container-high rounded w-3/4"></div>
              <div className="h-4 bg-surface-container-high rounded w-1/2"></div>
              <div className="h-10 bg-surface-container-high rounded w-1/3"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !libro) {
    return (
      <div className="w-full flex-1 bg-background py-margin flex items-center justify-center">
        <div className="max-w-md mx-auto px-4 text-center">
          <span className="material-symbols-outlined text-[56px] text-error mb-2">menu_book</span>
          <h2 className="font-headline-sm text-headline-sm text-primary mb-2">
            Libro no encontrado
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant mb-6">
            {error || 'El libro solicitado no existe.'}
          </p>
          <Link
            to="/catalogo"
            className="px-5 py-2.5 font-label-md text-label-md rounded-lg bg-primary text-on-primary hover:bg-primary-container"
          >
            Volver al Catálogo
          </Link>
        </div>
      </div>
    );
  }

  const isOutOfStock = libro.existencias <= 0;
  const isLowStock = libro.existencias > 0 && libro.existencias <= 4;

  return (
    <div className="w-full flex-1 bg-background py-margin">
      <div className="max-w-5xl mx-auto px-margin-mobile sm:px-gutter lg:px-margin">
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

        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 font-label-md text-label-md text-outline mb-6">
          <Link to="/catalogo" className="hover:text-primary transition-colors">
            Catálogo
          </Link>
          <span>/</span>
          <span className="text-primary font-semibold truncate max-w-xs">{libro.titulo}</span>
        </nav>

        <div className="bg-surface-container-lowest rounded-2xl shadow-sm p-6 sm:p-10 flex flex-col md:flex-row gap-8 lg:gap-12">
          {/* Portada grande con degradado Stitch */}
          <div className="shrink-0 flex justify-center">
            <div
              className={`relative aspect-[2/3] w-56 sm:w-64 rounded-xl shadow-xl bg-gradient-to-br ${
                libro.gradiente || 'from-primary-container via-[#152e4d] to-primary'
              } p-6 flex flex-col justify-between text-on-primary overflow-hidden`}
            >
              <div className="absolute -right-8 -bottom-8 w-40 h-40 rounded-full bg-secondary-fixed/10 pointer-events-none blur-xl"></div>
              <div className="flex justify-between items-start z-10">
                <span className="font-label-sm text-label-sm tracking-widest uppercase text-secondary-fixed-dim font-bold">
                  {libro.tag || 'AYD Editores'}
                </span>
              </div>
              <div className="my-auto text-center z-10">
                <span className="block font-headline-lg text-[54px] leading-none text-secondary-fixed-dim/40 font-bold mb-2">
                  {libro.monograma || libro.titulo.slice(0, 2).toUpperCase()}
                </span>
                <p className="font-headline-sm text-headline-sm text-on-primary line-clamp-2">
                  {libro.titulo}
                </p>
              </div>
              <div className="z-10 text-center">
                <p className="font-label-sm text-label-sm text-on-primary-container tracking-wider">
                  {libro.autor}
                </p>
              </div>
            </div>
          </div>

          {/* Información */}
          <div className="flex-1 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="font-label-sm text-label-sm text-secondary uppercase tracking-wider font-semibold">
                  {libro.tag || 'Catálogo General'}
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
                <span className="font-label-sm text-label-sm text-outline">
                  {libro.subtitulo || 'Edición Conmemorativa'}
                </span>
              </div>

              <h1 className="font-display-lg text-display-lg-mobile sm:text-display-lg text-primary tracking-tight mb-2">
                {libro.titulo}
              </h1>
              <p className="font-headline-sm text-headline-sm text-on-surface-variant font-normal mb-6">
                {libro.autor}
              </p>

              <div className="flex items-center gap-3 mb-6">
                {isOutOfStock ? (
                  <span className="px-3 py-1 rounded-full text-label-md font-semibold bg-[#FED7D7] text-[#C53030]">
                    Agotado
                  </span>
                ) : isLowStock ? (
                  <span className="px-3 py-1 rounded-full text-label-md font-semibold bg-[#FEFCBF] text-[#975A16]">
                    Últimas {libro.existencias} unidades disponibles
                  </span>
                ) : (
                  <span className="px-3 py-1 rounded-full text-label-md font-semibold bg-[#E6F4EA] text-[#2F855A]">
                    En stock ({libro.existencias} unidades)
                  </span>
                )}
              </div>

              <div className="bg-surface-container-low p-4 rounded-xl mb-6">
                <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider block mb-1">
                  Precio de Mostrador
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="font-price-lg text-3xl font-bold text-primary">
                    {formatQ(libro.precio)}
                  </span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">
                    IVA incluido (12%)
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-6 border-t border-surface-container-high">
              <Link
                to="/catalogo"
                className="px-4 py-2.5 rounded-lg bg-surface-container hover:bg-surface-container-high text-primary font-label-md text-label-md transition-colors"
              >
                Volver
              </Link>
              <button
                onClick={() => {
                  if (!isAuthenticated) {
                    navigate(`/login?redirect=${encodeURIComponent(`/libros/${id}`)}`);
                    return;
                  }
                  setIsSaleOpen(true);
                }}
                disabled={isOutOfStock}
                className={`flex-1 py-2.5 rounded-lg font-title-md text-title-md flex items-center justify-center gap-2 shadow-sm transition-all active:scale-95 ${
                  isOutOfStock
                    ? 'bg-surface-variant text-outline cursor-not-allowed opacity-60'
                    : 'bg-[#8B2E3C] hover:bg-[#722531] text-on-primary'
                }`}
                type="button"
              >
                <span className="material-symbols-outlined text-[18px]">
                  {isOutOfStock ? 'block' : isAdmin ? 'point_of_sale' : 'shopping_bag'}
                </span>
                <span>
                  {isOutOfStock
                    ? 'Sin Existencias'
                    : isAdmin
                    ? 'Vender Este Libro'
                    : 'Comprar Este Libro'}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Modal de venta */}
        {isSaleOpen && (
          <SaleDialog
            libro={libro}
            isOpen={isSaleOpen}
            onClose={() => setIsSaleOpen(false)}
            onSuccess={(msg) => {
              showToast(msg);
              loadLibro();
            }}
          />
        )}
      </div>
    </div>
  );
}
