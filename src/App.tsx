import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { AdminLayout } from './layouts/AdminLayout'; 
import { Home } from './pages/Home';
import { Shop } from './pages/Shop';
import { Catalogo } from './pages/Catalogo';
import { Produto } from './pages/Produto';
import { Cart } from './pages/Cart';
import { Login } from './pages/Login';
import { AdminLogin } from './pages/admin/Login';
import { Dashboard } from './pages/admin/Dashboard';
import { Products } from './pages/admin/Products';
import { Customers } from './pages/admin/Customers';
import { Orders } from './pages/admin/Orders';
import { Settings } from './pages/admin/Settings';
import { RotaProtegida } from './components/RotaProtegida';

const App: React.FC = () => {
  return (
    <HashRouter>
      <Routes>
        {/* Rotas Públicas da Loja */}
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="shop" element={<Shop />} />
          <Route path="catalogo" element={<Catalogo />} />
          <Route path="produto/:id" element={<Produto />} />
          <Route path="cart" element={<Cart />} />
          <Route path="about" element={<div className="p-20 text-center font-serif text-2xl text-gray-400">Página Sobre (Em construção)</div>} />
        </Route>
        
        {/* Autenticação */}
        <Route path="/login" element={<Login />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        
        {/* Rotas Administrativas Protegidas */}
        {/* O componente RotaProtegida verifica a sessão e redireciona para /admin/login se não autenticado */}
        <Route element={<RotaProtegida />}>
          <Route path="/admin" element={<AdminLayout />}>
            {/* Redireciona /admin para /admin/dashboard */}
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="products" element={<Products />} />
            <Route path="customers" element={<Customers />} />
            <Route path="orders" element={<Orders />} />
            <Route path="settings" element={<Settings />} />
            
            <Route path="finance" element={<div className="p-8">Financeiro (Em breve)</div>} />
          </Route>
        </Route>

      </Routes>
    </HashRouter>
  );
};

export default App;