import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { listarLibros } from '../api/libros';
import { formatQ } from '../utils/format';
import SaleDialog from '../components/SaleDialog';
import { useRole } from '../context/RoleContext';

export default function Inicio() {
  const navigate = useNavigate();
  const { isAdmin, isAuthenticated } = useRole();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showToast, setShowToast] = useState(true);
  const [toastMessage, setToastMessage] = useState(null);
  const [libros, setLibros] = useState([]);
  const [selectedBookForSale, setSelectedBookForSale] = useState(null);

  const handleBookAction = (book) => {
    if (!isAuthenticated) {
      navigate('/login?redirect=/');
      return;
    }
    setSelectedBookForSale(book);
  };

  useEffect(() => {
    listarLibros().then(setLibros).catch(console.error);

    const timer = setTimeout(() => {
      setShowToast(false);
    }, 5500);
    return () => clearTimeout(timer);
  }, []);

  function handleSearchSubmit(e) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchTerm.trim()) params.set('q', searchTerm.trim());
    if (selectedCategory !== 'all') params.set('categoria', selectedCategory);
    navigate(`/catalogo?${params.toString()}`);
  }

  function handleSaleSuccess(msg) {
    setToastMessage(msg);
    listarLibros().then(setLibros).catch(console.error);
    setTimeout(() => setToastMessage(null), 4500);
  }

  // Find books for Recién agregados
  const getBook = (titlePart) =>
    libros.find((l) => l.titulo.toLowerCase().includes(titlePart.toLowerCase())) || {};

  const cleanArch = getBook('Clean Architecture');
  const pedroParamo = getBook('Pedro Páramo');
  const ddd = getBook('Domain-Driven');
  const hombresMaiz = getBook('Hombres de maíz');

  return (
    <div className="w-full flex-1 bg-background">
      <div className="max-w-7xl mx-auto px-margin-mobile sm:px-gutter lg:px-margin py-margin">
        <div className="flex flex-col w-full">
          {/* Welcome Toast Notifier */}
          {showToast && (
            <div
              className="hidden sm:flex items-center gap-space-sm bg-surface-container-lowest text-on-surface px-space-md py-space-sm rounded-lg shadow-xl border-l-4 border-secondary fixed top-20 right-6 z-50 pointer-events-auto transition-all duration-500 transform translate-y-0 opacity-100"
              id="welcome-toast"
            >
              <span
                className="material-symbols-outlined text-secondary text-[20px]"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                auto_stories
              </span>
              <div className="flex flex-col">
                <span className="font-label-md text-label-md text-primary font-semibold">
                  Bienvenido a Librería AYD
                </span>
                <span className="font-body-sm text-body-sm text-on-surface-variant">
                  Tu acervo de literatura y academia en Guatemala.
                </span>
              </div>
              <button
                className="ml-space-sm text-outline hover:text-on-surface"
                onClick={() => setShowToast(false)}
                type="button"
              >
                <span className="material-symbols-outlined text-[16px]">close</span>
              </button>
            </div>
          )}

          {/* Action Toast Notifier */}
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

          {/* Hero Literario con atmósfera bibliográfica */}
          <section className="relative w-full rounded-2xl overflow-hidden bg-primary-container text-on-primary shadow-xl px-margin-mobile sm:px-margin py-14 sm:py-20 mb-space-xl">
            {/* Capas ornamentales de fondo */}
            <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(#fdc668_1px,transparent_1px)] [background-size:24px_24px]"></div>
            <div className="absolute -right-24 -top-24 w-96 h-96 rounded-full bg-secondary-container/10 blur-3xl pointer-events-none"></div>
            <div className="absolute -left-20 -bottom-20 w-80 h-80 rounded-full bg-tertiary-container/30 blur-3xl pointer-events-none"></div>

            <div className="relative z-10 max-w-3xl mx-auto flex flex-col items-center text-center">
              <div className="inline-flex items-center gap-space-xs px-space-md py-1 rounded-full bg-surface-container-lowest/10 backdrop-blur-sm mb-space-md">
                <span
                  className="material-symbols-outlined text-secondary-fixed text-[16px]"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  school
                </span>
                <span className="font-label-sm text-label-sm text-secondary-fixed tracking-widest uppercase font-semibold">
                  Catálogo Académico &amp; Literario
                </span>
              </div>

              <h1 className="font-display-lg text-display-lg text-on-primary mb-space-md">
                Encuentra tu próxima lectura
              </h1>

              <p className="font-body-lg text-body-lg text-primary-fixed/90 max-w-2xl mb-space-xl">
                Descubre obras maestras de la literatura latinoamericana, clásicos universales y
                libros técnicos de ingeniería.
              </p>

              {/* Gran Buscador Central */}
              <form
                onSubmit={handleSearchSubmit}
                className="w-full bg-surface-container-lowest p-space-xs sm:p-space-sm rounded-xl shadow-2xl flex flex-col sm:flex-row items-stretch gap-space-xs sm:gap-space-sm"
              >
                <div className="flex items-center pl-space-sm text-outline-variant">
                  <span className="material-symbols-outlined text-[22px] text-primary">search</span>
                </div>
                <div className="flex-1 min-w-0">
                  <input
                    className="w-full h-12 bg-transparent text-on-surface font-body-md text-body-md placeholder:text-outline focus:outline-none px-space-xs"
                    placeholder="Buscar por título, autor o palabra clave..."
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <div className="hidden md:flex items-center border-l border-surface-container-high px-space-sm">
                  <select
                    className="bg-transparent font-label-md text-label-md text-on-surface-variant focus:outline-none cursor-pointer pr-space-xs"
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                  >
                    <option value="all">Todas las categorías</option>
                    <option value="literatura">Literatura Latinoamericana</option>
                    <option value="ingenieria">Ingeniería &amp; Software</option>
                    <option value="clasicos">Clásicos Universales</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="h-12 px-space-lg bg-primary hover:bg-primary-container text-on-primary font-title-md text-title-md rounded-lg flex items-center justify-center gap-space-xs transition-all duration-150 active:scale-95 shadow-md cursor-pointer"
                >
                  <span>Explorar Catálogo</span>
                  <span className="material-symbols-outlined text-secondary-fixed text-[18px]">
                    arrow_forward
                  </span>
                </button>
              </form>

              {/* Quick Chips */}
              <div className="mt-space-md flex flex-wrap items-center justify-center gap-space-xs sm:gap-space-sm">
                <span className="font-label-sm text-label-sm text-primary-fixed/70">Frecuentes:</span>
                <Link
                  to="/catalogo?q=Gabriel+García+Márquez"
                  className="font-label-sm text-label-sm text-surface-container-lowest/80 hover:text-secondary-fixed bg-surface-container-lowest/10 px-space-sm py-0.5 rounded-full transition-colors"
                >
                  Gabriel García Márquez
                </Link>
                <Link
                  to="/catalogo?q=Arquitectura+Limpia"
                  className="font-label-sm text-label-sm text-surface-container-lowest/80 hover:text-secondary-fixed bg-surface-container-lowest/10 px-space-sm py-0.5 rounded-full transition-colors"
                >
                  Arquitectura Limpia
                </Link>
                <Link
                  to="/catalogo?q=Miguel+Ángel+Asturias"
                  className="font-label-sm text-label-sm text-surface-container-lowest/80 hover:text-secondary-fixed bg-surface-container-lowest/10 px-space-sm py-0.5 rounded-full transition-colors"
                >
                  Miguel Ángel Asturias
                </Link>
              </div>
            </div>
          </section>

          {/* Métricas Rápidas / StatCards */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-space-md sm:gap-gutter mb-space-xl">
            {/* Tarjeta 1 */}
            <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm flex items-center gap-space-md group hover:shadow-md transition-shadow">
              <div className="w-14 h-14 rounded-xl bg-primary-fixed/40 flex items-center justify-center text-primary group-hover:scale-105 transition-transform">
                <span
                  className="material-symbols-outlined text-[28px]"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  menu_book
                </span>
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider font-semibold">
                  Libros en Catálogo
                </span>
                <div className="flex items-baseline gap-space-xs">
                  <span className="font-headline-lg text-headline-lg text-primary">
                    {libros.length || 20}
                  </span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">
                    títulos activos
                  </span>
                </div>
              </div>
            </div>

            {/* Tarjeta 2 */}
            <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm flex items-center gap-space-md group hover:shadow-md transition-shadow">
              <div className="w-14 h-14 rounded-xl bg-secondary-fixed/50 flex items-center justify-center text-secondary group-hover:scale-105 transition-transform">
                <span
                  className="material-symbols-outlined text-[28px]"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  trending_up
                </span>
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider font-semibold">
                  Unidades Vendidas
                </span>
                <div className="flex items-baseline gap-space-xs">
                  <span className="font-headline-lg text-headline-lg text-primary">142</span>
                  <span className="font-body-sm text-body-sm text-secondary font-medium">
                    +18% este mes
                  </span>
                </div>
              </div>
            </div>

            {/* Tarjeta 3 */}
            <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm flex items-center gap-space-md group hover:shadow-md transition-shadow">
              <div className="w-14 h-14 rounded-xl bg-tertiary-fixed/60 flex items-center justify-center text-tertiary-container group-hover:scale-105 transition-transform">
                <span
                  className="material-symbols-outlined text-[28px]"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  payments
                </span>
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider font-semibold">
                  Ingresos Totales
                </span>
                <div className="flex items-baseline gap-space-xs">
                  <span className="font-headline-lg text-headline-lg text-primary font-bold">
                    Q 28,450<span className="text-headline-sm">.00</span>
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Sección: Top 3 más vendidos (Podio Editorial) */}
          <section className="mb-space-xl">
            <div className="flex items-end justify-between mb-space-md pb-space-xs">
              <div>
                <div className="flex items-center gap-space-xs text-secondary mb-1">
                  <span
                    className="material-symbols-outlined text-[18px]"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    military_tech
                  </span>
                  <span className="font-label-sm text-label-sm uppercase tracking-widest font-semibold">
                    Selección de Honor
                  </span>
                </div>
                <h2 className="font-headline-md text-headline-md text-primary">
                  Top 3 más vendidos
                </h2>
              </div>
              <Link
                to="/mas-vendidos"
                className="inline-flex items-center gap-1 font-title-md text-title-md text-secondary hover:text-on-secondary-container transition-colors"
              >
                <span>Ver ranking completo</span>
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter items-stretch">
              {/* #2 Plata: Ficciones */}
              <div className="order-2 md:order-1 bg-surface-container-lowest rounded-xl shadow-sm p-space-md flex flex-col relative group hover:-translate-y-1 transition-all duration-200">
                {/* Medalla Plata */}
                <div className="absolute -top-3 left-6 z-20 flex items-center gap-1 px-space-sm py-1 bg-outline text-surface-container-lowest rounded-full shadow-sm">
                  <span
                    className="material-symbols-outlined text-[16px]"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    military_tech
                  </span>
                  <span className="font-label-sm text-label-sm font-bold">2° Plata</span>
                </div>
                {/* Portada CSS */}
                <div className="w-full aspect-[2/3] rounded-lg overflow-hidden shadow-inner flex flex-col justify-between p-space-md relative mb-space-md bg-gradient-to-br from-primary via-tertiary-container to-primary-container">
                  <div className="flex justify-between items-start opacity-70">
                    <span className="font-label-sm text-label-sm text-surface-container-lowest font-medium">
                      Narrativa
                    </span>
                    <span className="material-symbols-outlined text-surface-container-lowest text-[20px]">
                      menu_book
                    </span>
                  </div>
                  <div className="flex flex-col items-center justify-center my-auto">
                    <span className="font-display-lg text-display-lg text-surface-container-lowest tracking-tight drop-shadow-md select-none font-bold">
                      FI
                    </span>
                    <div className="w-12 h-0.5 bg-surface-container-lowest/40 my-space-xs"></div>
                  </div>
                  <div className="text-center">
                    <p className="font-label-sm text-label-sm text-surface-container-lowest/80 font-medium tracking-wider">
                      Jorge Luis Borges
                    </p>
                  </div>
                </div>
                <div className="flex flex-col flex-1 justify-between">
                  <div>
                    <h3 className="font-headline-sm text-headline-sm text-primary group-hover:text-secondary transition-colors line-clamp-1">
                      Ficciones
                    </h3>
                    <p className="font-body-md text-body-md text-on-surface-variant mb-space-sm">
                      Jorge Luis Borges
                    </p>
                  </div>
                  <div className="pt-space-sm bg-surface-container-low/50 -mx-space-md -mb-space-md p-space-md rounded-b-xl flex items-center justify-between">
                    <div className="flex flex-col">
                      <span className="font-label-sm text-label-sm text-on-surface-variant font-medium">
                        26 unidades vendidas
                      </span>
                      <span className="font-price-lg text-price-lg text-primary">Q 140.00</span>
                    </div>
                    <Link
                      to="/libros/6"
                      className="px-space-md py-2 bg-surface-container-high hover:bg-surface-container text-on-surface font-label-md text-label-md rounded-lg transition-all active:scale-95 text-center"
                    >
                      Detalles
                    </Link>
                  </div>
                </div>
              </div>

              {/* #1 Oro: Cien años de soledad */}
              <div className="order-1 md:order-2 bg-surface-container-lowest rounded-xl shadow-md p-space-md flex flex-col relative group hover:-translate-y-1 transition-all duration-200">
                {/* Medalla Oro Flotante */}
                <div className="absolute -top-3 left-6 z-20 flex items-center gap-1 px-space-sm py-1 bg-secondary text-surface-container-lowest rounded-full shadow-md">
                  <span
                    className="material-symbols-outlined text-[16px]"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    workspace_premium
                  </span>
                  <span className="font-label-sm text-label-sm font-bold">1° Oro</span>
                </div>
                {/* Portada CSS Ilustrativa 2:3 */}
                <div className="w-full aspect-[2/3] rounded-lg overflow-hidden shadow-inner flex flex-col justify-between p-space-md relative mb-space-md bg-gradient-to-br from-primary-container via-primary to-secondary-container">
                  <div className="flex justify-between items-start opacity-70">
                    <span className="font-label-sm text-label-sm text-surface-container-lowest font-medium">
                      AYD Clásicos
                    </span>
                    <span className="material-symbols-outlined text-secondary-fixed text-[20px]">
                      auto_stories
                    </span>
                  </div>
                  <div className="flex flex-col items-center justify-center my-auto">
                    <span className="font-display-lg text-display-lg text-secondary-fixed tracking-tight drop-shadow-md select-none font-bold">
                      CS
                    </span>
                    <div className="w-12 h-0.5 bg-secondary-fixed/50 my-space-xs"></div>
                  </div>
                  <div className="text-center">
                    <p className="font-label-sm text-label-sm text-surface-container-lowest/90 font-medium tracking-wider">
                      Gabriel García Márquez
                    </p>
                  </div>
                </div>
                {/* Metadatos de Libro */}
                <div className="flex flex-col flex-1 justify-between">
                  <div>
                    <h3 className="font-headline-sm text-headline-sm text-primary group-hover:text-secondary transition-colors line-clamp-1">
                      Cien años de soledad
                    </h3>
                    <p className="font-body-md text-body-md text-on-surface-variant mb-space-sm">
                      Gabriel García Márquez
                    </p>
                  </div>
                  <div className="pt-space-sm bg-surface-container-low/50 -mx-space-md -mb-space-md p-space-md rounded-b-xl flex items-center justify-between">
                    <div className="flex flex-col">
                      <span className="font-label-sm text-label-sm text-on-surface-variant font-medium">
                        32 unidades vendidas
                      </span>
                      <span className="font-price-lg text-price-lg text-primary">Q 185.00</span>
                    </div>
                    <Link
                      to="/libros/2"
                      className="px-space-md py-2 bg-primary hover:bg-primary-container text-on-primary font-label-md text-label-md rounded-lg shadow-sm transition-all active:scale-95 text-center"
                    >
                      Detalles
                    </Link>
                  </div>
                </div>
              </div>

              {/* #3 Bronce: El Señor Presidente */}
              <div className="order-3 bg-surface-container-lowest rounded-xl shadow-sm p-space-md flex flex-col relative group hover:-translate-y-1 transition-all duration-200">
                {/* Medalla Bronce */}
                <div className="absolute -top-3 left-6 z-20 flex items-center gap-1 px-space-sm py-1 bg-secondary-container text-on-secondary-container rounded-full shadow-sm">
                  <span
                    className="material-symbols-outlined text-[16px]"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    military_tech
                  </span>
                  <span className="font-label-sm text-label-sm font-bold">3° Bronce</span>
                </div>
                {/* Portada CSS */}
                <div className="w-full aspect-[2/3] rounded-lg overflow-hidden shadow-inner flex flex-col justify-between p-space-md relative mb-space-md bg-gradient-to-br from-tertiary via-secondary to-primary-container">
                  <div className="flex justify-between items-start opacity-70">
                    <span className="font-label-sm text-label-sm text-surface-container-lowest font-medium">
                      Premio Nobel
                    </span>
                    <span className="material-symbols-outlined text-secondary-fixed text-[20px]">
                      auto_stories
                    </span>
                  </div>
                  <div className="flex flex-col items-center justify-center my-auto">
                    <span className="font-display-lg text-display-lg text-secondary-fixed-dim tracking-tight drop-shadow-md select-none font-bold">
                      SP
                    </span>
                    <div className="w-12 h-0.5 bg-secondary-fixed-dim/40 my-space-xs"></div>
                  </div>
                  <div className="text-center">
                    <p className="font-label-sm text-label-sm text-surface-container-lowest/80 font-medium tracking-wider">
                      Miguel Ángel Asturias
                    </p>
                  </div>
                </div>
                <div className="flex flex-col flex-1 justify-between">
                  <div>
                    <h3 className="font-headline-sm text-headline-sm text-primary group-hover:text-secondary transition-colors line-clamp-1">
                      El Señor Presidente
                    </h3>
                    <p className="font-body-md text-body-md text-on-surface-variant mb-space-sm">
                      Miguel Ángel Asturias
                    </p>
                  </div>
                  <div className="pt-space-sm bg-surface-container-low/50 -mx-space-md -mb-space-md p-space-md rounded-b-xl flex items-center justify-between">
                    <div className="flex flex-col">
                      <span className="font-label-sm text-label-sm text-on-surface-variant font-medium">
                        24 unidades vendidas
                      </span>
                      <span className="font-price-lg text-price-lg text-primary">Q 160.00</span>
                    </div>
                    <Link
                      to="/libros/5"
                      className="px-space-md py-2 bg-surface-container-high hover:bg-surface-container text-on-surface font-label-md text-label-md rounded-lg transition-all active:scale-95 text-center"
                    >
                      Detalles
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Sección: Recién Agregados */}
          <section className="mb-space-xl">
            <div className="flex items-center justify-between mb-space-md">
              <div>
                <div className="flex items-center gap-space-xs text-primary mb-1">
                  <span className="material-symbols-outlined text-[18px]">new_releases</span>
                  <span className="font-label-sm text-label-sm uppercase tracking-widest font-semibold">
                    Novedades en estantería
                  </span>
                </div>
                <h2 className="font-headline-md text-headline-md text-primary">Recién agregados</h2>
              </div>
              <Link
                to="/catalogo"
                className="font-label-md text-label-md text-primary hover:text-primary-container flex items-center gap-1 transition-colors"
              >
                <span>Ver catálogo completo</span>
                <span className="material-symbols-outlined text-[16px]">chevron_right</span>
              </Link>
            </div>

            {/* 4 BookCards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md">
              {/* Card 1: Clean Architecture */}
              <div className="bg-surface-container-lowest rounded-xl shadow-sm p-space-md flex flex-col justify-between group hover:shadow-md hover:-translate-y-1 transition-all duration-150">
                <div>
                  <div className="w-full aspect-[2/3] rounded-lg overflow-hidden shadow-inner flex flex-col justify-between p-space-md relative mb-space-md bg-gradient-to-br from-primary-container via-surface-tint to-primary">
                    <span className="font-label-sm text-label-sm text-primary-fixed uppercase tracking-wider font-semibold">
                      Ingeniería
                    </span>
                    <div className="flex flex-col items-center justify-center my-auto">
                      <span className="font-display-lg text-display-lg text-surface-container-lowest tracking-tight select-none font-bold">
                        CA
                      </span>
                      <span className="material-symbols-outlined text-primary-fixed-dim text-[20px] mt-1">
                        terminal
                      </span>
                    </div>
                    <p className="text-center font-label-sm text-label-sm text-primary-fixed/80">
                      Robert C. Martin
                    </p>
                  </div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#E6F4EA] text-[#2F855A]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#2F855A]"></span>
                      En stock ({cleanArch.existencias ?? 14})
                    </span>
                    <span className="font-price-sm text-price-sm text-primary">Q 320.00</span>
                  </div>
                  <h4 className="font-title-md text-title-md text-primary group-hover:text-secondary transition-colors line-clamp-1">
                    Clean Architecture
                  </h4>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mb-space-md">
                    Robert C. Martin
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-space-xs pt-space-xs">
                  <Link
                    to={`/libros/${cleanArch.id || 13}`}
                    className="w-full py-2 bg-surface-container-high hover:bg-surface-container text-on-surface font-label-md text-label-md rounded-lg transition-colors flex items-center justify-center gap-1 text-center"
                  >
                    <span className="material-symbols-outlined text-[16px]">visibility</span>
                    <span>Detalle</span>
                  </Link>
                  <button
                    onClick={() => handleBookAction(cleanArch)}
                    disabled={(cleanArch.existencias ?? 14) <= 0}
                    className="w-full py-2 bg-tertiary-container hover:bg-tertiary text-on-tertiary font-label-md text-label-md rounded-lg transition-colors flex items-center justify-center gap-1 shadow-sm active:scale-95 cursor-pointer"
                    type="button"
                  >
                    <span className="material-symbols-outlined text-[16px]">
                      {isAdmin ? 'point_of_sale' : 'shopping_bag'}
                    </span>
                    <span>{isAdmin ? 'Vender' : 'Comprar'}</span>
                  </button>
                </div>
              </div>

              {/* Card 2: Pedro Páramo */}
              <div className="bg-surface-container-lowest rounded-xl shadow-sm p-space-md flex flex-col justify-between group hover:shadow-md hover:-translate-y-1 transition-all duration-150">
                <div>
                  <div className="w-full aspect-[2/3] rounded-lg overflow-hidden shadow-inner flex flex-col justify-between p-space-md relative mb-space-md bg-gradient-to-br from-inverse-surface via-primary-container to-secondary">
                    <span className="font-label-sm text-label-sm text-secondary-fixed uppercase tracking-wider font-semibold">
                      Ficción
                    </span>
                    <div className="flex flex-col items-center justify-center my-auto">
                      <span className="font-display-lg text-display-lg text-surface-bright tracking-tight select-none font-bold">
                        PP
                      </span>
                      <span className="material-symbols-outlined text-secondary-fixed text-[20px] mt-1">
                        nights_stay
                      </span>
                    </div>
                    <p className="text-center font-label-sm text-label-sm text-surface-bright/80">
                      Juan Rulfo
                    </p>
                  </div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#E6F4EA] text-[#2F855A]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#2F855A]"></span>
                      En stock ({pedroParamo.existencias ?? 8})
                    </span>
                    <span className="font-price-sm text-price-sm text-primary">Q 95.00</span>
                  </div>
                  <h4 className="font-title-md text-title-md text-primary group-hover:text-secondary transition-colors line-clamp-1">
                    Pedro Páramo
                  </h4>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mb-space-md">
                    Juan Rulfo
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-space-xs pt-space-xs">
                  <Link
                    to={`/libros/${pedroParamo.id || 8}`}
                    className="w-full py-2 bg-surface-container-high hover:bg-surface-container text-on-surface font-label-md text-label-md rounded-lg transition-colors flex items-center justify-center gap-1 text-center"
                  >
                    <span className="material-symbols-outlined text-[16px]">visibility</span>
                    <span>Detalle</span>
                  </Link>
                  <button
                    onClick={() => handleBookAction(pedroParamo)}
                    disabled={(pedroParamo.existencias ?? 8) <= 0}
                    className="w-full py-2 bg-tertiary-container hover:bg-tertiary text-on-tertiary font-label-md text-label-md rounded-lg transition-colors flex items-center justify-center gap-1 shadow-sm active:scale-95 cursor-pointer"
                    type="button"
                  >
                    <span className="material-symbols-outlined text-[16px]">
                      {isAdmin ? 'point_of_sale' : 'shopping_bag'}
                    </span>
                    <span>{isAdmin ? 'Vender' : 'Comprar'}</span>
                  </button>
                </div>
              </div>

              {/* Card 3: Domain-Driven Design */}
              <div className="bg-surface-container-lowest rounded-xl shadow-sm p-space-md flex flex-col justify-between group hover:shadow-md hover:-translate-y-1 transition-all duration-150">
                <div>
                  <div className="w-full aspect-[2/3] rounded-lg overflow-hidden shadow-inner flex flex-col justify-between p-space-md relative mb-space-md bg-gradient-to-br from-primary via-on-primary-fixed-variant to-surface-tint">
                    <span className="font-label-sm text-label-sm text-primary-fixed uppercase tracking-wider font-semibold">
                      Software
                    </span>
                    <div className="flex flex-col items-center justify-center my-auto">
                      <span className="font-display-lg text-display-lg text-primary-fixed tracking-tight select-none font-bold">
                        DDD
                      </span>
                      <span className="material-symbols-outlined text-primary-fixed text-[20px] mt-1">
                        schema
                      </span>
                    </div>
                    <p className="text-center font-label-sm text-label-sm text-primary-fixed/80">
                      Eric Evans
                    </p>
                  </div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#FEFCBF] text-[#975A16]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#975A16] animate-pulse"></span>
                      Últimas {ddd.existencias ?? 3}
                    </span>
                    <span className="font-price-sm text-price-sm text-primary">Q 390.00</span>
                  </div>
                  <h4 className="font-title-md text-title-md text-primary group-hover:text-secondary transition-colors line-clamp-1">
                    Domain-Driven Design
                  </h4>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mb-space-md">
                    Eric Evans
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-space-xs pt-space-xs">
                  <Link
                    to={`/libros/${ddd.id || 14}`}
                    className="w-full py-2 bg-surface-container-high hover:bg-surface-container text-on-surface font-label-md text-label-md rounded-lg transition-colors flex items-center justify-center gap-1 text-center"
                  >
                    <span className="material-symbols-outlined text-[16px]">visibility</span>
                    <span>Detalle</span>
                  </Link>
                  <button
                    onClick={() => handleBookAction(ddd)}
                    disabled={(ddd.existencias ?? 3) <= 0}
                    className="w-full py-2 bg-tertiary-container hover:bg-tertiary text-on-tertiary font-label-md text-label-md rounded-lg transition-colors flex items-center justify-center gap-1 shadow-sm active:scale-95 cursor-pointer"
                    type="button"
                  >
                    <span className="material-symbols-outlined text-[16px]">
                      {isAdmin ? 'point_of_sale' : 'shopping_bag'}
                    </span>
                    <span>{isAdmin ? 'Vender' : 'Comprar'}</span>
                  </button>
                </div>
              </div>

              {/* Card 4: Hombres de maíz */}
              <div className="bg-surface-container-lowest rounded-xl shadow-sm p-space-md flex flex-col justify-between group hover:shadow-md hover:-translate-y-1 transition-all duration-150">
                <div>
                  <div className="w-full aspect-[2/3] rounded-lg overflow-hidden shadow-inner flex flex-col justify-between p-space-md relative mb-space-md bg-gradient-to-br from-secondary via-secondary-container to-primary-container">
                    <span className="font-label-sm text-label-sm text-surface-container-lowest uppercase tracking-wider font-semibold">
                      Guatemala
                    </span>
                    <div className="flex flex-col items-center justify-center my-auto">
                      <span className="font-display-lg text-display-lg text-surface-container-lowest tracking-tight select-none font-bold">
                        HM
                      </span>
                      <span className="material-symbols-outlined text-surface-container-lowest text-[20px] mt-1">
                        nature
                      </span>
                    </div>
                    <p className="text-center font-label-sm text-label-sm text-surface-container-lowest/80">
                      Miguel Ángel Asturias
                    </p>
                  </div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#E6F4EA] text-[#2F855A]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#2F855A]"></span>
                      En stock ({hombresMaiz.existencias ?? 11})
                    </span>
                    <span className="font-price-sm text-price-sm text-primary">Q 175.00</span>
                  </div>
                  <h4 className="font-title-md text-title-md text-primary group-hover:text-secondary transition-colors line-clamp-1">
                    Hombres de maíz
                  </h4>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mb-space-md">
                    Miguel Ángel Asturias
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-space-xs pt-space-xs">
                  <Link
                    to={`/libros/${hombresMaiz.id || 7}`}
                    className="w-full py-2 bg-surface-container-high hover:bg-surface-container text-on-surface font-label-md text-label-md rounded-lg transition-colors flex items-center justify-center gap-1 text-center"
                  >
                    <span className="material-symbols-outlined text-[16px]">visibility</span>
                    <span>Detalle</span>
                  </Link>
                  <button
                    onClick={() => handleBookAction(hombresMaiz)}
                    disabled={(hombresMaiz.existencias ?? 11) <= 0}
                    className="w-full py-2 bg-tertiary-container hover:bg-tertiary text-on-tertiary font-label-md text-label-md rounded-lg transition-colors flex items-center justify-center gap-1 shadow-sm active:scale-95 cursor-pointer"
                    type="button"
                  >
                    <span className="material-symbols-outlined text-[16px]">
                      {isAdmin ? 'point_of_sale' : 'shopping_bag'}
                    </span>
                    <span>{isAdmin ? 'Vender' : 'Comprar'}</span>
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Banner Editorial / Curaduría de fondo */}
          <section className="rounded-xl bg-surface-container-low p-space-lg flex flex-col md:flex-row items-center justify-between gap-space-md">
            <div className="flex items-center gap-space-md">
              <div className="w-12 h-12 rounded-full bg-secondary-container/30 flex items-center justify-center text-secondary">
                <span className="material-symbols-outlined text-[24px]">local_library</span>
              </div>
              <div>
                <h4 className="font-headline-sm text-headline-sm text-primary">
                  ¿Buscas una edición especial o técnica?
                </h4>
                <p className="font-body-md text-body-md text-on-surface-variant">
                  Realizamos pedidos bibliográficos especializados para estudiantes y catedráticos
                  universitarios.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-space-sm w-full md:w-auto">
              <Link
                to="/catalogo"
                className="w-full md:w-auto px-space-lg py-2.5 bg-primary hover:bg-primary-container text-on-primary font-title-md text-title-md rounded-lg transition-all shadow-sm text-center"
              >
                Solicitar Libro
              </Link>
            </div>
          </section>

          {/* Modal de Venta */}
          {selectedBookForSale && (
            <SaleDialog
              libro={selectedBookForSale}
              isOpen={Boolean(selectedBookForSale)}
              onClose={() => setSelectedBookForSale(null)}
              onSuccess={handleSaleSuccess}
            />
          )}
        </div>
      </div>
    </div>
  );
}
