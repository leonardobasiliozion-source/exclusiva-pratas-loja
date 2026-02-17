import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { Gem } from 'lucide-react';

export const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useStore();
  const navigate = useNavigate();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate auth logic
    if (email === 'admin@exclusiva.com' && password === 'admin') {
      login(email, 'admin');
      navigate('/admin');
    } else {
      login(email, 'customer');
      navigate('/');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-gray-50 px-4">
      <div className="bg-white p-8 md:p-12 shadow-sm max-w-md w-full border border-gray-100">
        <div className="text-center mb-10">
          <Gem className="w-10 h-10 mx-auto text-brand-gold mb-4" />
          <h1 className="text-2xl font-serif text-brand-black">Bem-vindo de volta</h1>
          <p className="text-gray-500 text-sm mt-2">Acesse sua conta para continuar</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-xs uppercase tracking-widest text-gray-500 mb-2">E-mail</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 p-3 focus:outline-none focus:border-brand-gold transition-colors"
              placeholder="seu@email.com"
              required
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-widest text-gray-500 mb-2">Senha</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 p-3 focus:outline-none focus:border-brand-gold transition-colors"
              placeholder="••••••••"
              required
            />
            <div className="mt-2 text-right">
              <a href="#" className="text-xs text-gray-400 hover:text-brand-gold">Esqueceu sua senha?</a>
            </div>
          </div>

          <button type="submit" className="w-full bg-brand-black text-white py-4 text-xs uppercase tracking-widest hover:bg-brand-gold transition-colors">
            Entrar
          </button>
        </form>

        <div className="mt-8 pt-8 border-t border-gray-100 text-center">
          <p className="text-sm text-gray-500">
            Não tem uma conta? <a href="#" className="text-brand-gold font-bold ml-1">Cadastre-se</a>
          </p>
          <div className="mt-4 p-3 bg-blue-50 text-blue-800 text-xs rounded">
            <p><strong>Dica de teste:</strong></p>
            <p>Admin: admin@exclusiva.com / admin</p>
            <p>Cliente: qualquer email / qualquer senha</p>
          </div>
        </div>
      </div>
    </div>
  );
};