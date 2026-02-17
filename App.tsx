import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { Shop } from './pages/Shop';
import { Catalogo } from './pages/Catalogo';
import { Produto } from './pages/Produto'; // Importação nova
import { Cart } from './pages/Cart';
import { Login } from './pages/Login';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { useStore } from './store/useStore';

interface ProtectedRouteProps {
  children: React.ReactNode;
  role: 'admin' | 'customer';
}

// Protected Route Component
const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, role }) => {
  const user = useStore(state => state.user);
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (role === 'admin' && user.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

const App: React.FC = () => {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="shop" element={<Shop />} />
          <Route path="catalogo" element={<Catalogo />} />
          <Route path="produto/:id" element={<Produto />} /> {/* Rota de Detalhes */}
          <Route path="cart" element={<Cart />} />
          <Route path="about" element={<div className="p-20 text-center font-serif text-2xl text-gray-400">Página Sobre (Em construção)</div>} />
        </Route>
        
        <Route path="/login" element={<Login />} />
        
        <Route 
          path="/admin" 
          element={
            <ProtectedRoute role="admin">
              <AdminDashboard />
            </ProtectedRoute>
          } 
        />
      </Routes>
    </HashRouter>
  );
};

export default App;