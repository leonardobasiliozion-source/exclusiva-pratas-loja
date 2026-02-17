import React from 'react';
import { Trash2, Minus, Plus, ArrowRight } from 'lucide-react';
import { useStore } from '../store/useStore';
import { Link } from 'react-router-dom';

export const Cart: React.FC = () => {
  const { cart, removeFromCart, updateQuantity, cartTotal } = useStore();

  if (cart.length === 0) {
    return (
      <div className="container mx-auto px-4 py-32 text-center">
        <h2 className="text-3xl font-serif mb-4">Sua sacola está vazia</h2>
        <p className="text-gray-500 mb-8">Navegue pela nossa loja e descubra peças incríveis.</p>
        <Link 
          to="/shop" 
          className="inline-block bg-brand-black text-white px-8 py-3 text-sm uppercase tracking-widest hover:bg-gray-800 transition-colors"
        >
          Voltar para a Loja
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-16">
      <h1 className="text-3xl font-serif mb-12 text-center">Sacola de Compras</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-8">
          {cart.map((item) => (
            <div key={item.id} className="flex gap-6 border-b border-gray-100 pb-6">
              <div className="w-24 h-32 bg-gray-100 flex-shrink-0">
                <img 
                  src={item.images && item.images[0] ? item.images[0] : 'https://via.placeholder.com/150'} 
                  alt={item.name} 
                  className="w-full h-full object-cover" 
                />
              </div>
              <div className="flex-grow">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-serif text-lg">{item.name}</h3>
                  <button 
                    onClick={() => removeFromCart(item.id)}
                    className="text-gray-400 hover:text-red-500 transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
                <p className="text-gray-500 text-sm mb-4">
                  {item.categories?.name || 'Prata 925'}
                </p>
                <div className="flex justify-between items-end">
                  <div className="flex items-center border border-gray-200">
                    <button 
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="p-2 hover:bg-gray-50 text-gray-600"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="px-4 text-sm font-medium">{item.quantity}</span>
                    <button 
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="p-2 hover:bg-gray-50 text-gray-600"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                  <p className="font-medium">
                    {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(item.price * item.quantity)}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="bg-white p-8 border border-gray-100 h-fit sticky top-24">
          <h3 className="font-serif text-xl mb-6">Resumo do Pedido</h3>
          
          <div className="space-y-4 mb-6 text-sm text-gray-600">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(cartTotal())}</span>
            </div>
            <div className="flex justify-between">
              <span>Frete</span>
              <span className="text-green-600">Grátis</span>
            </div>
          </div>
          
          <div className="border-t border-gray-100 pt-4 mb-8">
            <div className="flex justify-between font-bold text-lg">
              <span>Total</span>
              <span>{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(cartTotal())}</span>
            </div>
          </div>

          <button className="w-full bg-brand-black text-white py-4 text-xs uppercase tracking-widest hover:bg-brand-gold transition-colors flex items-center justify-center gap-2">
            Finalizar Compra <ArrowRight size={16} />
          </button>
          
          <p className="text-xs text-center text-gray-400 mt-4">
            Compra segura e garantida.
          </p>
        </div>
      </div>
    </div>
  );
};