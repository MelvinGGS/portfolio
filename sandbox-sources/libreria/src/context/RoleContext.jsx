import React, { createContext, useContext, useState } from 'react';

const RoleContext = createContext();

const STORAGE_KEY = 'ayd_user_session';

export function RoleProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const login = (usernameOrEmail, password) => {
    const input = (usernameOrEmail || '').trim().toLowerCase();
    const pass = (password || '').trim();

    if (!input || !pass) {
      throw new Error('Por favor ingresa tu usuario o correo y tu contraseña.');
    }

    // 1. Rol Administrador
    if (
      (input === 'admin' || input === 'admin@libreria.com' || input === 'administrador') &&
      (pass === 'admin123' || pass === 'admin' || pass === 'ayd2026' || pass === '123456')
    ) {
      const adminUser = {
        username: 'admin',
        email: 'admin@libreria.com',
        nombre: 'Administrador General',
        role: 'admin',
      };
      setUser(adminUser);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(adminUser));
      return adminUser;
    }

    // 2. Cliente 1: Carlos Mendoza
    if (
      (input === 'cliente1' || input === 'cliente1@libreria.com') &&
      (pass === 'cliente123' || pass === '123456' || pass === 'cliente')
    ) {
      const cliente1 = {
        username: 'cliente1',
        email: 'cliente1@libreria.com',
        nombre: 'Carlos Mendoza',
        role: 'cliente',
      };
      setUser(cliente1);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cliente1));
      return cliente1;
    }

    // 3. Cliente 2: Ana Morales
    if (
      (input === 'cliente2' || input === 'cliente2@libreria.com') &&
      (pass === 'cliente123' || pass === '123456' || pass === 'cliente')
    ) {
      const cliente2 = {
        username: 'cliente2',
        email: 'cliente2@libreria.com',
        nombre: 'Ana Morales',
        role: 'cliente',
      };
      setUser(cliente2);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cliente2));
      return cliente2;
    }

    // 4. Fallback para cuentas de Cliente genéricas
    if (
      (input === 'cliente' || input === 'cliente@libreria.com' || input.includes('@') || input.length >= 3) &&
      (pass === 'cliente123' || pass === 'cliente' || pass === '123456' || pass.length >= 4)
    ) {
      const clienteUser = {
        username: input.includes('@') ? input.split('@')[0] : input,
        email: input.includes('@') ? input : `${input}@correo.com`,
        nombre: input === 'cliente' ? 'Lector Registrado' : input,
        role: 'cliente',
      };
      setUser(clienteUser);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(clienteUser));
      return clienteUser;
    }

    throw new Error('Credenciales incorrectas. Verifica tu usuario y contraseña.');
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  const role = user?.role || 'guest';
  const isAuthenticated = Boolean(user);
  const isAdmin = user?.role === 'admin';
  const isCliente = user?.role === 'cliente';

  return (
    <RoleContext.Provider
      value={{
        user,
        role,
        isAuthenticated,
        isAdmin,
        isCliente,
        login,
        logout,
      }}
    >
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  const context = useContext(RoleContext);
  if (!context) {
    throw new Error('useRole debe usarse dentro de un RoleProvider');
  }
  return context;
}
