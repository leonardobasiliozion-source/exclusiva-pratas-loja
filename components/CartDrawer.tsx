import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { X, Minus, Plus, Trash2, ShoppingBag, ArrowRight, MessageCircle } from 'lucide-react';
import { useStore } from '../store/useStore';

export const CartDrawer: React.FC = () => {
  const { 
    cart, 
    isCartOpen, 
    closeCart, 
    removeFromCart, 
    updateQuantity, 
    cartTotal 
  } = useStore();

  const WHATSAPP_NUMBER = '5538999166088';

  // Fechar com ESC
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeCart();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [closeCart]);

  // Bloquear scroll do body quando aberto
  useEffect(() => {
    if (isCartOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
  }, [isCartOpen]);

  // Formatar Mensagem WhatsApp
  const handleWhatsAppCheckout = () => {
    const totalFormatted = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(cartTotal());
    
    let message = `*Olá! Quero finalizar meu pedido na Exclusiva Pratas:*\n\n`;
    
    cart.forEach(item => {
      message += `▪️ ${item.quantity}x ${item.name}\n   (R$ ${item.price.toFixed(2)})\n`;
    });

    message += `\n*Total: ${totalFormatted}*`;
    message += `\n\nAguardo as instruções de pagamento e envio.`;

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  return (
    <>
      {/* Overlay Escuro (Fundo) */}
      <div 
        className={`
          fixed inset-0 bg-black/50 z-[60] transition-opacity duration-300 backdrop-blur-sm
          ${isCartOpen ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'}
        `}
        onClick={closeCart}
      />

      {/* Drawer (Painel Lateral) */}
      <div 
        className={`
          fixed inset-y-0 right-0 z-[70] w-full max-w-md bg-white shadow-2xl transform transition-transform duration-500 ease-in-out
          ${isCartOpen ? 'translate-x-0' : 'translate-x-full'}
        `}
      >
        <div className="flex flex-col h-full">
          
          {/* 1. Header do Carrinho */}
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-white">
            <div className="flex items-center gap-2">
              <ShoppingBag size={20} className="text-brand-gold" />
              <h2 className="text-lg font-serif font-medium text-brand-black">Sua Sacola ({cart.reduce((a,b) => a + b.quantity, 0)})</h2>
            </div>
            <button 
              onClick={closeCart}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500 hover:text-brand-black"
            >
              <X size={20} />
            </button>
          </div>

          {/* 2. Lista de Produtos */}
          <div className="flex-1 overflow-y-auto p-6 bg-gray-50/50">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center text-gray-400 mb-2">
                  <ShoppingBag size={32} />
                </div>
                <h3 className="text-xl font-serif text-gray-800">Seu carrinho está vazio</h3>
                <p className="text-gray-500 text-sm max-w-xs">
                  Navegue pela nossa coleção e descubra joias exclusivas para você.
                </p>
                <button 
                  onClick={closeCart}
                  className="mt-4 border-b border-brand-black pb-1 text-xs uppercase tracking-widest font-bold hover:text-brand-gold hover:border-brand-gold transition-colors"
                >
                  Continuar Comprando
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {cart.map((item) => (
                  <div key={item.id} className="flex gap-4 bg-white p-3 border border-gray-100 rounded-sm shadow-sm animate-fade-in">
                    {/* Imagem */}
                    <div className="w-20 h-20 flex-shrink-0 bg-gray-100 overflow-hidden">
                      <img 
                        src={item.images?.[0] || 'https://via.placeholder.com/150'} 
                        alt={item.name} 
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Detalhes */}
                    <div className="flex-1 flex flex-col justify-between">
                      <div className="flex justify-between items-start">
                        <h4 className="font-serif text-sm text-gray-900 line-clamp-2 pr-2">{item.name}</h4>
                        <button 
                          onClick={() => removeFromCart(item.id)}
                          className="text-gray-400 hover:text-red-500 transition-colors p-1 -mr-1"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>

                      <div className="flex justify-between items-end mt-2">
                        {/* Controles de Qtd */}
                        <div className="flex items-center border border-gray-200 bg-white h-7">
                          <button 
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="w-7 h-full flex items-center justify-center hover:bg-gray-50 text-gray-600"
                          >
                            <Minus size={12} />
                          </button>
                          <span className="w-8 text-center text-xs font-medium">{item.quantity}</span>
                          <button 
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="w-7 h-full flex items-center justify-center hover:bg-gray-50 text-gray-600"
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                        
                        <div className="text-right">
                          <span className="text-xs text-gray-400 block">Unit: R$ {item.price.toFixed(2)}</span>
                          <span className="font-medium text-sm text-brand-black">
                            {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(item.price * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 3. Rodapé (Footer) */}
          {cart.length > 0 && (
            <div className="border-t border-gray-100 bg-white p-6 space-y-4">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-gray-500">
                  <span>Subtotal</span>
                  <span>{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(cartTotal())}</span>
                </div>
                <div className="flex justify-between text-gray-500">
                  <span>Frete</span>
                  <span className="text-xs italic">(Calculado no checkout)</span>
                </div>
                <div className="flex justify-between text-lg font-serif font-bold text-brand-black pt-2 border-t border-gray-100 mt-2">
                  <span>Total</span>
                  <span>{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(cartTotal())}</span>
                </div>
              </div>

              <div className="grid gap-3">
                <button 
                  onClick={handleWhatsAppCheckout}
                  className="w-full bg-[#25D366] hover:bg-[#128C7E] text-white py-4 px-4 text-xs uppercase font-bold tracking-widest transition-all shadow-sm flex items-center justify-center gap-2"
                >
                  <MessageCircle size={18} fill="white" className="text-white" />
                  Finalizar pelo WhatsApp
                </button>
                
                <button 
                  onClick={closeCart}
                  className="w-full bg-white border border-gray-200 text-gray-500 hover:text-brand-black hover:border-brand-black py-3 text-xs uppercase tracking-widest transition-colors font-medium"
                >
                  Continuar Comprando
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};