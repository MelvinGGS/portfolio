import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { RoleProvider } from './context/RoleContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Inicio from './pages/Inicio';
import Catalogo from './pages/Catalogo';
import DetalleLibro from './pages/DetalleLibro';
import MasVendidos from './pages/MasVendidos';
import Ventas from './pages/Ventas';
import AdminLibros from './pages/AdminLibros';
import Login from './pages/Login';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <RoleProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col bg-surface text-on-surface">
          <Navbar />
          <main className="flex-1 pt-16 flex flex-col">
          <Routes>
            <Route path="/" element={<Inicio />} />
            <Route path="/login" element={<Login />} />
            <Route path="/catalogo" element={<Catalogo />} />
            <Route path="/libros/:id" element={<DetalleLibro />} />
            <Route path="/mas-vendidos" element={<MasVendidos />} />
            <Route path="/ventas" element={<Ventas />} />
            <Route path="/admin/libros" element={<AdminLibros />} />
            <Route path="/administrar-libros" element={<AdminLibros />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  </RoleProvider>
);
}
