import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { Gem, Eye, EyeOff, Lock, AlertCircle, Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';

export const AdminLogin: React.FC = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  
  const { 
    register, 
    handleSubmit, 
    formState: { errors, isSubmitting } 
  } = useForm();

  const onSubmit = async (data: any) => {
    setAuthError(null);
    
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      });

      if (error) {
        throw error;
      }

      // Login bem sucedido
      navigate('/admin/dashboard');
      
    } catch (err: any) {
      console.error('Erro de login:', err.message);
      if (err.message.includes('Invalid login')) {
        setAuthError('E-mail ou senha incorretos.');
      } else {
        setAuthError('Ocorreu um erro ao tentar entrar. Tente novamente.');
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4 font-sans">
      
      <div className="w-full max-w-md">
        
        {/* Header Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-white rounded-full shadow-sm mb-4">
            <Gem className="text-brand-gold w-6 h-6" />
          </div>
          <h1 className="text-2xl font-serif text-brand-black tracking-wider font-bold">EXCLUSIVA</h1>
          <p className="text-xs text-gray-500 uppercase tracking-[0.3em] mt-1">Pratas 925</p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-sm shadow-xl border border-gray-100 p-8 sm:p-10">
          <div className="mb-8 text-center">
            <h2 className="text-xl font-serif text-gray-800">Acesso Administrativo</h2>
            <p className="text-gray-400 text-sm mt-2 font-light">
              Entre com suas credenciais para gerenciar a loja.
            </p>
          </div>

          {authError && (
            <div className="mb-6 p-4 bg-red-50 border border-red-100 flex items-center gap-3 text-red-700 text-sm rounded-sm animate-fade-in">
              <AlertCircle size={18} />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            
            {/* Campo E-mail */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-gray-500">
                E-mail
              </label>
              <input 
                type="email" 
                {...register('email', { required: 'O e-mail é obrigatório' })}
                className={`w-full bg-gray-50 border p-3 text-sm outline-none transition-colors focus:bg-white
                  ${errors.email ? 'border-red-300 focus:border-red-500' : 'border-gray-200 focus:border-brand-black'}`}
                placeholder="admin@exclusivapratas.com"
              />
              {errors.email && (
                <span className="text-xs text-red-500 block">{errors.email.message as string}</span>
              )}
            </div>

            {/* Campo Senha */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-gray-500 flex justify-between">
                <span>Senha</span>
              </label>
              <div className="relative">
                <input 
                  type={showPassword ? 'text' : 'password'}
                  {...register('password', { required: 'A senha é obrigatória' })}
                  className={`w-full bg-gray-50 border p-3 pr-10 text-sm outline-none transition-colors focus:bg-white
                    ${errors.password ? 'border-red-300 focus:border-red-500' : 'border-gray-200 focus:border-brand-black'}`}
                  placeholder="••••••••"
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-gray-400 hover:text-gray-600 focus:outline-none"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && (
                <span className="text-xs text-red-500 block">{errors.password.message as string}</span>
              )}
            </div>

            {/* Botão Submit */}
            <button 
              type="submit" 
              disabled={isSubmitting}
              className="w-full bg-brand-black text-white py-4 text-xs font-bold uppercase tracking-widest hover:bg-brand-gold transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed shadow-sm hover:shadow-md"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" /> Autenticando...
                </>
              ) : (
                <>
                  <Lock size={14} className="mb-0.5" /> Entrar no Painel
                </>
              )}
            </button>
          </form>
        </div>

        <div className="mt-8 text-center">
          <p className="text-xs text-gray-400">
            &copy; 2025 Exclusiva Pratas. Área restrita.
          </p>
        </div>
      </div>
    </div>
  );
};