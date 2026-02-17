import React, { useState, useEffect } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { ShoppingBag, User as UserIcon, Menu, X, Gem } from 'lucide-react';
import { useStore } from '../store/useStore';
import { CartDrawer } from './CartDrawer';
import { supabase } from '../lib/supabaseClient';

export const Layout: React.FC = () => {
  const { cart, user, logout, openCart } = useStore();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const [promoText, setPromoText] = useState('Frete Grátis para compras acima de R$ 299');
  const [promoActive, setPromoActive] = useState(true);

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const isActive = (path: string) => location.pathname === path ? 'text-brand-gold' : 'text-gray-600 hover:text-brand-black';

  // Buscar configurações de promoção
  useEffect(() => {
    const fetchPromoSettings = async () => {
      try {
        const { data } = await supabase.from('store_settings').select('promo_text, promo_active').single();
        if (data) {
          setPromoText(data.promo_text || 'Frete Grátis para compras acima de R$ 299');
          setPromoActive(data.promo_active);
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchPromoSettings();
  }, [location.pathname]); // Atualiza ao mudar de rota (caso edite no admin e volte)

  return (
    <div className="min-h-screen flex flex-col bg-brand-light">
      {/* Top Bar Promocional Dinâmica */}
      {promoActive && (
        <div className="bg-brand-black text-white text-xs py-2 text-center tracking-widest uppercase">
          {promoText}
        </div>
      )}

      {/* Navigation */}
      <nav className="bg-white border-b border-gray-100 sticky top-0 z-50">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center h-20">
            
            {/* Mobile Menu Button */}
            <button 
              className="md:hidden text-brand-black"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>

            {/* Logo */}
            <Link to="/" className="text-2xl font-serif font-semibold tracking-wider flex items-center gap-2">
              <Gem className="text-brand-gold" size={24} />
              <span className="text-brand-black">EXCLUSIVA</span>
            </Link>

            {/* Desktop Links */}
            <div className="hidden md:flex items-center space-x-8 text-sm font-medium tracking-wide">
              <Link to="/" className={isActive('/')}>INÍCIO</Link>
              <Link to="/catalogo" className={isActive('/catalogo')}>COLEÇÃO</Link>
              <Link to="/about" className={isActive('/about')}>SOBRE</Link>
              {user?.role === 'admin' && (
                <Link to="/admin" className="text-brand-gold font-bold">PAINEL ADMIN</Link>
              )}
            </div>

            {/* Icons */}
            <div className="flex items-center space-x-6">
              {user ? (
                <div className="relative group cursor-pointer">
                  <UserIcon className="w-5 h-5 text-gray-600 hover:text-brand-gold transition-colors" />
                  <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-100 shadow-lg rounded-sm py-2 hidden group-hover:block">
                    <div className="px-4 py-2 text-xs text-gray-500 border-b border-gray-100 mb-2">Olá, {user.email}</div>
                    <button onClick={logout} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">Sair</button>
                  </div>
                </div>
              ) : (
                <Link to="/login">
                  <UserIcon className="w-5 h-5 text-gray-600 hover:text-brand-gold transition-colors" />
                </Link>
              )}

              {/* Botão Carrinho */}
              <button 
                onClick={openCart} 
                className="relative group focus:outline-none"
              >
                <ShoppingBag className="w-5 h-5 text-gray-600 group-hover:text-brand-gold transition-colors" />
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-brand-gold text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                    {cartCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden bg-white border-t border-gray-100 px-4 py-4 space-y-4">
            <Link to="/" className="block text-sm font-medium text-gray-800" onClick={() => setIsMenuOpen(false)}>INÍCIO</Link>
            <Link to="/catalogo" className="block text-sm font-medium text-gray-800" onClick={() => setIsMenuOpen(false)}>COLEÇÃO</Link>
            <Link to="/about" className="block text-sm font-medium text-gray-800" onClick={() => setIsMenuOpen(false)}>SOBRE</Link>
            {user?.role === 'admin' && (
               <Link to="/admin" className="block text-sm font-medium text-brand-gold" onClick={() => setIsMenuOpen(false)}>PAINEL ADMIN</Link>
            )}
          </div>
        )}
      </nav>

      <main className="flex-grow">
        <Outlet />
      </main>

      <CartDrawer />

      {/* Footer */}
      <footer className="bg-brand-black text-white pt-16 pb-8">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
            <div>
              <h3 className="font-serif text-xl mb-6 tracking-wider">EXCLUSIVA</h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                Joias em Prata 925 com design autoral e acabamento impecável. Eternize momentos com brilho e sofisticação.
              </p>
            </div>
            <div>
              <h4 className="font-bold text-sm uppercase tracking-widest mb-6 text-brand-gold">Links Úteis</h4>
              <ul className="space-y-3 text-sm text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">Sobre Nós</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Guia de Medidas</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Política de Troca</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Cuidados com a Joia</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-sm uppercase tracking-widest mb-6 text-brand-gold">Contato</h4>
              <ul className="space-y-3 text-sm text-gray-400">
                <li>(11) 99999-9999</li>
                <li>contato@exclusivapratas.com.br</li>
                <li>Seg - Sex: 09h às 18h</li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-sm uppercase tracking-widest mb-6 text-brand-gold">Newsletter</h4>
              <div className="flex flex-col gap-4">
                <input 
                  type="email" 
                  placeholder="Seu e-mail" 
                  className="bg-gray-800 border-none text-white text-sm p-3 focus:ring-1 focus:ring-brand-gold outline-none"
                />
                <button className="bg-brand-gold text-brand-black font-bold text-xs uppercase tracking-widest py-3 px-6 hover:bg-white transition-colors">
                  Assinar
                </button>
              </div>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center text-xs text-gray-500 uppercase tracking-widest">
            &copy; 2025 Exclusiva Pratas 925. Todos os direitos reservados.
          </div>
        </div>
      </footer>
    </div>
  );
};