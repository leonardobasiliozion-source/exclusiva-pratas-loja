import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Truck, ShieldCheck, Award } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { Product, StoreSettings } from '../types';
import { useStore } from '../store/useStore';
import { mockProducts } from '../services/mockData';

export const Home: React.FC = () => {
  const { addToCart } = useStore();
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [loading, setLoading] = useState(true);

  // Busca dados iniciais (Settings + Produtos)
  useEffect(() => {
    const fetchHomeData = async () => {
      setLoading(true);
      try {
        // 1. Fetch Store Settings
        const { data: settingsData } = await supabase
          .from('store_settings')
          .select('*')
          .single();
        
        if (settingsData) setSettings(settingsData);

        // 2. Fetch Featured Products
        const { data: productsData } = await supabase
          .from('products')
          .select('*, categories(name)')
          .eq('is_featured', true)
          .eq('is_active', true)
          .limit(4);

        if (!productsData || productsData.length === 0) {
          setFeaturedProducts(mockProducts.filter(p => p.is_featured).slice(0, 4));
        } else {
          setFeaturedProducts(productsData as unknown as Product[]);
        }

      } catch (error) {
        console.error('Erro ao buscar dados da home:', error);
        setFeaturedProducts(mockProducts.filter(p => p.is_featured).slice(0, 4));
      } finally {
        setLoading(false);
      }
    };

    fetchHomeData();
  }, []);

  // Valores padrão (Fallback se o banco falhar ou não tiver config)
  const bannerUrl = settings?.banner_home_url || 'https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?auto=format&fit=crop&q=80&w=2000';
  const bannerTitle = settings?.banner_home_title || 'Prata 925\nLegítima & Eterna';
  const bannerSubtitle = settings?.banner_home_subtitle || 'Design minimalista e acabamento impecável para quem busca sofisticação sem excessos.';

  return (
    <div className="animate-fade-in font-sans text-brand-black">
      {/* 1. Hero Section (Banner Principal Dinâmico) */}
      <section className="relative h-[85vh] flex items-center justify-center overflow-hidden bg-gray-100">
        <div 
          className="absolute inset-0 z-0 bg-cover bg-center transition-transform duration-[20s] hover:scale-105"
          style={{ backgroundImage: `url("${bannerUrl}")` }}
        ></div>
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/20 to-black/50 z-10"></div>
        
        <div className="relative z-20 text-center text-white px-4 max-w-4xl mx-auto">
          <span className="block text-xs md:text-sm tracking-[0.4em] uppercase mb-6 text-brand-silver font-medium">
            Exclusividade em cada detalhe
          </span>
          <h1 className="text-5xl md:text-7xl font-serif font-light mb-8 leading-tight tracking-wide whitespace-pre-line">
            {bannerTitle}
          </h1>
          <p className="text-gray-200 text-lg mb-10 font-light max-w-xl mx-auto whitespace-pre-line">
            {bannerSubtitle}
          </p>
          <Link 
            to="/shop" 
            className="group inline-flex items-center gap-3 bg-white text-brand-black px-10 py-4 text-xs uppercase tracking-[0.2em] font-bold hover:bg-brand-gold hover:text-white transition-all duration-300"
          >
            Explorar Coleção
            <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </section>

      {/* 2. Categorias Minimalistas */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { name: 'Colares', img: 'https://images.unsplash.com/photo-1599643478518-17488fbbcd75?auto=format&fit=crop&q=80&w=600' },
              { name: 'Anéis', img: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&q=80&w=600' },
              { name: 'Brincos', img: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&q=80&w=600' },
              { name: 'Pulseiras', img: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&q=80&w=600' }
            ].map((cat) => (
              <Link to={`/catalogo?category=${cat.name}`} key={cat.name} className="group block relative aspect-[3/4] overflow-hidden cursor-pointer">
                <img 
                  src={cat.img} 
                  alt={cat.name} 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 grayscale group-hover:grayscale-0"
                />
                <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-colors"></div>
                <div className="absolute bottom-8 left-0 w-full text-center">
                  <span className="inline-block bg-white/90 backdrop-blur-sm px-8 py-3 text-xs uppercase tracking-widest font-bold group-hover:bg-brand-black group-hover:text-white transition-colors">
                    {cat.name}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Destaques da Coleção (Vindo do Supabase) */}
      <section className="py-20 bg-brand-light">
        <div className="container mx-auto px-6">
          <div className="flex flex-col items-center mb-16">
            <h2 className="text-3xl font-serif mb-4 text-gray-900">Curadoria Especial</h2>
            <div className="w-12 h-0.5 bg-brand-gold"></div>
          </div>

          {loading ? (
            <div className="text-center py-20 text-gray-400 font-serif">Carregando joias exclusivas...</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12">
              {featuredProducts.map((product) => (
                <div key={product.id} className="group">
                  <Link to={`/produto/${product.id}`} className="block relative overflow-hidden mb-5 bg-gray-200 aspect-[4/5]">
                    <img 
                      src={product.images && product.images[0] ? product.images[0] : 'https://via.placeholder.com/400'} 
                      alt={product.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors"></div>
                    
                    {/* Botão de Adicionar Rápido */}
                    <button 
                      onClick={(e) => {
                        e.preventDefault();
                        addToCart(product);
                      }}
                      className="absolute bottom-0 left-0 w-full bg-white text-brand-black py-4 font-bold text-xs uppercase tracking-widest translate-y-full group-hover:translate-y-0 transition-transform duration-300 hover:bg-brand-black hover:text-white z-10"
                    >
                      Adicionar à Sacola
                    </button>
                  </Link>

                  <div className="text-center">
                    <p className="text-[10px] text-gray-500 uppercase tracking-widest mb-2">
                      {product.categories?.name || 'Prata 925'}
                    </p>
                    <Link to={`/produto/${product.id}`}>
                      <h3 className="font-serif text-lg text-gray-900 mb-2 group-hover:text-brand-gold transition-colors">
                        {product.name}
                      </h3>
                    </Link>
                    <p className="font-medium text-gray-600">
                      {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(product.price)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
          
          <div className="text-center mt-16">
            <Link to="/catalogo" className="text-xs font-bold uppercase tracking-widest border-b border-brand-black pb-1 hover:text-brand-gold hover:border-brand-gold transition-colors">
              Ver Toda a Loja
            </Link>
          </div>
        </div>
      </section>

      {/* 4. Nosso Compromisso (Diferenciais) */}
      <section className="py-24 border-t border-gray-100 bg-white">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 rounded-full bg-gray-50 flex items-center justify-center mb-6 text-brand-gold">
                <Award size={32} strokeWidth={1.5} />
              </div>
              <h3 className="font-serif text-lg mb-3">Prata 925 Certificada</h3>
              <p className="text-gray-500 text-sm leading-relaxed max-w-xs mx-auto">
                Todas as nossas joias acompanham certificado de garantia vitalícia quanto ao teor da prata.
              </p>
            </div>
            
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 rounded-full bg-gray-50 flex items-center justify-center mb-6 text-brand-gold">
                <Truck size={32} strokeWidth={1.5} />
              </div>
              <h3 className="font-serif text-lg mb-3">Entrega Segura</h3>
              <p className="text-gray-500 text-sm leading-relaxed max-w-xs mx-auto">
                Embalagem discreta e segura, com código de rastreio para você acompanhar cada etapa.
              </p>
            </div>

            <div className="flex flex-col items-center">
              <div className="w-16 h-16 rounded-full bg-gray-50 flex items-center justify-center mb-6 text-brand-gold">
                <ShieldCheck size={32} strokeWidth={1.5} />
              </div>
              <h3 className="font-serif text-lg mb-3">Garantia de Qualidade</h3>
              <p className="text-gray-500 text-sm leading-relaxed max-w-xs mx-auto">
                Rígido controle de qualidade para garantir que você receba uma joia perfeita e duradoura.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};