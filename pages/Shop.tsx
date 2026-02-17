import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useStore } from '../store/useStore';
import { Product } from '../types';
import { mockProducts } from '../services/mockData';

export const Shop: React.FC = () => {
  const { addToCart } = useStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAllProducts = async () => {
      try {
        const { data, error } = await supabase
          .from('products')
          .select('*, categories(name)')
          .eq('is_active', true);

        if (error) throw error;
        
        if (!data || data.length === 0) {
           setProducts(mockProducts);
        } else {
           setProducts(data as unknown as Product[]);
        }
      } catch (err) {
        console.error('Erro ao buscar produtos:', err);
        setProducts(mockProducts);
      } finally {
        setLoading(false);
      }
    };
    fetchAllProducts();
  }, []);

  return (
    <div className="container mx-auto px-4 py-16">
      <div className="text-center mb-16">
        <h1 className="text-4xl font-serif mb-4 text-brand-black">Loja</h1>
        <p className="text-gray-500 max-w-2xl mx-auto font-light">
          Explore nossa coleção completa de joias em Prata 925. Peças selecionadas para trazer elegância ao seu dia a dia.
        </p>
      </div>

      {loading ? (
        <div className="text-center text-gray-400">Carregando catálogo...</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-8 gap-y-12">
          {products.map(product => (
            <div key={product.id} className="group flex flex-col">
              <div className="relative overflow-hidden mb-4 bg-gray-100 aspect-[4/5]">
                <img 
                  src={product.images && product.images[0] ? product.images[0] : 'https://via.placeholder.com/400'} 
                  alt={product.name}
                  className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700"
                />
                {product.stock_quantity === 0 && (
                  <div className="absolute inset-0 bg-white/60 flex items-center justify-center">
                    <span className="bg-black text-white px-3 py-1 text-xs uppercase">Esgotado</span>
                  </div>
                )}
                {product.stock_quantity > 0 && (
                  <button 
                    onClick={() => addToCart(product)}
                    className="absolute bottom-0 left-0 w-full bg-white/90 backdrop-blur-sm text-brand-black py-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300 font-medium text-xs uppercase tracking-widest hover:bg-brand-black hover:text-white"
                  >
                    Adicionar à Sacola
                  </button>
                )}
              </div>
              <div className="mt-auto text-center md:text-left">
                <p className="text-[10px] text-gray-500 uppercase tracking-wide mb-1">
                  {product.categories?.name || 'Prata 925'}
                </p>
                <h4 className="font-serif text-lg mb-2 group-hover:text-brand-gold transition-colors">{product.name}</h4>
                <p className="text-brand-black font-medium">
                  {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(product.price)}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};