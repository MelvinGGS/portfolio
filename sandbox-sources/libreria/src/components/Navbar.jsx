import React, { useState, useRef, useEffect } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useRole } from '../context/RoleContext';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  const { user, isAuthenticated, isAdmin, isCliente, logout } = useRole();

  const allNavLinks = [
    { name: 'Inicio', path: '/' },
    { name: 'Catálogo', path: '/catalogo' },
    { name: 'Más vendidos', path: '/mas-vendidos' },
    { name: 'Ventas', path: '/ventas', adminOnly: true },
    { name: 'Administrar', path: '/admin/libros', adminOnly: true },
  ];

  const navLinks = allNavLinks.filter((link) => !link.adminOnly || isAdmin);

  // Cerrar dropdown al hacer clic fuera
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    setDropdownOpen(false);
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-40 bg-primary-container text-on-primary shadow-[0_1px_8px_rgba(0,0,0,0.08)]">
      <div className="h-16 max-w-7xl mx-auto px-margin-mobile sm:px-gutter lg:px-margin flex items-center justify-between">
        <div className="flex items-center gap-space-md">
          <Link to="/" className="flex items-center gap-space-sm">
            <img
              alt="Logo Librería AYD"
              className="h-8 w-auto object-contain"
              src="https://lh3.googleusercontent.com/aida/AEtjO1UkHgyX0Xs2QPXMwtJsLVyuRObpFrVcqGtSEIn5KSkP1XMeM0i_G-iTooLpYLcuFF2judtVoo_CpLYI-jO8JVNpSybPldFTihaMRRKADecDAvok5jlVY4l00F0NWvQEK78QFXblP0OowrRydYuHYQab9ZemZ7GQu5ueicmB55oq0QSELa0JC1_6G1x7a8uLiIHt6AZimLzdAeuJ2eHyw0wS1Fm4fAB711-lcaeKSveo6P2aznNBWT4Ee-ja"
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
            <span className="font-headline-sm text-headline-sm tracking-tight text-on-primary hidden sm:inline-block">
              Librería AYD
            </span>
          </Link>
        </div>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-space-lg">
          {navLinks.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.path === '/'}
              className={({ isActive }) =>
                isActive
                  ? 'text-secondary-fixed-dim border-b-2 border-secondary-fixed-dim pb-1 font-title-md'
                  : 'font-body-md text-body-md text-on-primary/80 hover:text-on-primary transition-colors pb-1'
              }
            >
              {link.name}
            </NavLink>
          ))}
        </nav>

        {/* Right profile / login & mobile toggle */}
        <div className="flex items-center gap-space-sm sm:gap-space-md">
          {!isAuthenticated ? (
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-secondary hover:bg-secondary/90 text-on-secondary font-label-md text-label-md transition-all shadow-xs cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">login</span>
              <span>Iniciar Sesión</span>
            </Link>
          ) : (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2 p-1.5 rounded-full hover:bg-primary/50 transition-colors cursor-pointer"
                aria-expanded={dropdownOpen}
                aria-label="Menú de usuario"
              >
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-on-primary shadow-xs">
                  <span className="material-symbols-outlined text-[18px]">
                    {isAdmin ? 'admin_panel_settings' : 'person'}
                  </span>
                </div>
                <span className="hidden sm:inline-block font-label-md text-label-md text-on-primary font-medium max-w-[120px] truncate">
                  {user?.nombre || user?.username}
                </span>
                <span className="material-symbols-outlined text-[18px] text-on-primary/70">
                  {dropdownOpen ? 'expand_less' : 'expand_more'}
                </span>
              </button>

              {/* Dropdown Menu */}
              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-surface-container-lowest rounded-xl shadow-xl border border-outline-variant/30 py-2 z-50 animate-fadeIn text-on-surface">
                  <div className="px-4 py-3 border-b border-outline-variant/20">
                    <p className="font-title-md text-title-md text-primary font-semibold truncate">
                      {user?.nombre || user?.username}
                    </p>
                    <p className="font-body-sm text-body-sm text-on-surface-variant truncate">
                      {user?.email}
                    </p>
                    <div className="mt-2">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-label-sm font-semibold ${
                          isAdmin
                            ? 'bg-secondary-fixed text-primary'
                            : 'bg-surface-container-high text-on-surface'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[14px]">
                          {isAdmin ? 'admin_panel_settings' : 'person'}
                        </span>
                        <span>{isAdmin ? 'Administrador' : 'Cliente'}</span>
                      </span>
                    </div>
                  </div>

                  <div className="py-1">
                    {isAdmin && (
                      <>
                        <Link
                          to="/admin/libros"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-body-md text-on-surface hover:bg-surface-container transition-colors"
                        >
                          <span className="material-symbols-outlined text-[18px] text-outline">
                            library_add
                          </span>
                          <span>Administrar Catálogo</span>
                        </Link>
                        <Link
                          to="/ventas"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-body-md text-on-surface hover:bg-surface-container transition-colors"
                        >
                          <span className="material-symbols-outlined text-[18px] text-outline">
                            receipt_long
                          </span>
                          <span>Historial de Ventas</span>
                        </Link>
                      </>
                    )}
                  </div>

                  <div className="border-t border-outline-variant/20 pt-1">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-4 py-2 text-body-md text-error hover:bg-error-container/20 transition-colors cursor-pointer text-left"
                    >
                      <span className="material-symbols-outlined text-[18px]">logout</span>
                      <span>Cerrar Sesión</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Mobile hamburger */}
          <button
            aria-label="Abrir menú de navegación"
            className="md:hidden flex items-center justify-center p-space-xs text-on-primary hover:text-secondary-fixed transition-colors cursor-pointer"
            onClick={() => setMobileOpen(!mobileOpen)}
            type="button"
          >
            <span className="material-symbols-outlined text-[24px]">
              {mobileOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      {mobileOpen && (
        <div className="md:hidden bg-primary-container px-margin-mobile pb-space-md shadow-md border-t border-primary/20">
          <nav className="flex flex-col gap-space-sm pt-2">
            {navLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                end={link.path === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  isActive
                    ? 'py-space-xs transition-colors text-secondary-fixed-dim font-title-md'
                    : 'font-body-md text-body-md text-on-primary/80 hover:text-on-primary py-space-xs transition-colors'
                }
              >
                {link.name}
              </NavLink>
            ))}

            <div className="border-t border-on-primary/10 pt-3 mt-1">
              {!isAuthenticated ? (
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 py-2 text-secondary-fixed font-title-md"
                >
                  <span className="material-symbols-outlined text-[20px]">login</span>
                  <span>Iniciar Sesión</span>
                </Link>
              ) : (
                <div className="flex flex-col gap-2">
                  <div className="text-body-sm text-on-primary/70">
                    Conectado como <span className="font-semibold text-on-primary">{user?.nombre || user?.username}</span> ({isAdmin ? 'Admin' : 'Cliente'})
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex items-center gap-2 py-1 text-on-primary hover:text-secondary-fixed transition-colors text-left"
                  >
                    <span className="material-symbols-outlined text-[20px]">logout</span>
                    <span>Cerrar Sesión</span>
                  </button>
                </div>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
