import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useRole } from '../context/RoleContext';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isAuthenticated, user } = useRole();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  // Destino de redireccion tras autenticacion exitosa
  const queryParams = new URLSearchParams(location.search);
  const redirectPath = location.state?.from || queryParams.get('redirect') || '/';

  // Si ya esta autenticado, redirigir
  if (isAuthenticated && user) {
    navigate(redirectPath, { replace: true });
    return null;
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      login(identifier, password);
      navigate(redirectPath, { replace: true });
    } catch (err) {
      setError(err.message || 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-8rem)] w-full flex items-center justify-center py-12 px-margin-mobile sm:px-gutter bg-background">
      <div className="w-full max-w-md bg-surface-container-lowest p-8 sm:p-10 rounded-2xl shadow-md border border-outline-variant/30 animate-fadeIn">
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary text-on-primary mb-4 shadow-sm">
            <span className="material-symbols-outlined text-[30px]">local_library</span>
          </div>
          <h1 className="font-headline-lg text-headline-lg text-primary tracking-tight">
            Librería AYD
          </h1>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-1.5">
            Ingresa tus credenciales para acceder a tu cuenta
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6 p-3.5 rounded-lg bg-error-container text-on-error-container text-body-sm flex items-start gap-2.5 animate-fadeIn">
            <span className="material-symbols-outlined text-[20px] text-error flex-shrink-0">
              error
            </span>
            <span className="leading-snug">{error}</span>
          </div>
        )}

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div>
            <label
              htmlFor="identifier"
              className="block font-label-md text-label-md text-on-surface font-semibold mb-1.5"
            >
              Usuario o Correo Electrónico
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-outline">
                <span className="material-symbols-outlined text-[20px]">person</span>
              </span>
              <input
                id="identifier"
                name="identifier"
                type="text"
                required
                autoComplete="username"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="ej. usuario@correo.com"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-lg border border-outline-variant bg-surface text-on-surface font-body-md text-body-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 transition-all"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="password"
              className="block font-label-md text-label-md text-on-surface font-semibold mb-1.5"
            >
              Contraseña
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-outline">
                <span className="material-symbols-outlined text-[20px]">lock</span>
              </span>
              <input
                id="password"
                name="password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-lg border border-outline-variant bg-surface text-on-surface font-body-md text-body-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 transition-all"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-3 px-4 rounded-lg bg-primary hover:bg-[#16304F] text-on-primary font-title-md text-title-md font-semibold shadow-sm transition-all duration-150 active:scale-[0.99] disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined text-[20px]">login</span>
            <span>{loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}</span>
          </button>
        </form>

        {/* Back Link */}
        <div className="mt-8 text-center border-t border-outline-variant/30 pt-6">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 font-label-md text-label-md text-primary hover:text-secondary transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">arrow_back</span>
            <span>Volver al Catálogo e Inicio</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
