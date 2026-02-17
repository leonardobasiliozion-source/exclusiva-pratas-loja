import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  Minus, Plus, ShoppingBag, MessageCircle, 
  Truck, ShieldCheck, ChevronRight, Share2 
} from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { Product } from '../types';
import { useStore } from '../store/useStore';
import { mockProducts } from '../services/mockData';

export const Produto: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToCart } = useStore();

  // Estados
  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState<string>('');
  const [quantity, setQuantity] = useState(1);

  // Variáveis de Ambiente / Constantes
  const WHATSAPP_NUMBER = '5538999166088';

  // Buscar dados do produto
  useEffect(() => {
    const fetchProductData = async () => {
      setLoading(true);
      window.scrollTo(0, 0); // Rola para o topo ao trocar de produto
      
      try {
        if (!id) return;

        // 1. Busca o Produto Principal
        const { data: productData, error } = await supabase
          .from('products')
          .select('*, categories(name)')
          .eq('id', id)
          .single();

        let currentProduct: Product;

        if (error || !productData) {
          // Fallback para Mock Data se der erro ou não encontrar (Preview Mode)
          const mockFound = mockProducts.find(p => p.id === id);
          if (!mockFound) {
            console.error('Produto não encontrado');
            navigate('/catalogo');
            return;
          }
          currentProduct = mockFound;
        } else {
          currentProduct = productData as unknown as Product;
        }

        setProduct(currentProduct);
        setSelectedImage(currentProduct.images?.[0] || '');
        setQuantity(1); // Resetar quantidade

        // 2. Busca Produtos Relacionados (Mesma Categoria, excluindo o atual)
        let queryRelated = supabase
          .from('products')
          .select('*, categories(name)')
          .eq('is_active', true)
          .neq('id', currentProduct.id)
          .limit(4);

        if (currentProduct.category_id) {
          queryRelated = queryRelated.eq('category_id', currentProduct.category_id);
        }

        const { data: relatedData } = await queryRelated;

        if (relatedData && relatedData.length > 0) {
          setRelatedProducts(relatedData as unknown as Product[]);
        } else {
          // Fallback Mock para relacionados
          const mockRelated = mockProducts
            .filter(p => p.category_id === currentProduct.category_id && p.id !== currentProduct.id)
            .slice(0, 4);
          setRelatedProducts(mockRelated);
        }

      } catch (err) {
        console.error('Erro ao carregar produto:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProductData();
  }, [id, navigate]);

  // Handlers
  const handleAddToCart = () => {
    if (!product) return;
    // Adiciona X vezes o produto (simples loop ou update lógica futura no store)
    // Como o store atual adiciona 1 por vez, vamos chamar num loop ou melhorar o store depois.
    // Por enquanto, chamamos 1 vez e o usuário ajusta no carrinho, ou fazemos um loop rápido:
    for (let i = 0; i < quantity; i++) {
      addToCart(product);
    }
    navigate('/cart');
  };

  const handleWhatsAppBuy = () => {
    if (!product) return;
    const message = `Olá! Gostaria de comprar o produto: *${product.name}* (R$ ${product.price.toFixed(2)}). Poderia me dar mais detalhes?`;
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  const handleQuantityChange = (delta: number) => {
    if (!product) return;
    const newQty = quantity + delta;
    if (newQty >= 1 && newQty <= product.stock_quantity) {
      setQuantity(newQty);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-32 flex justify-center">
        <div className="animate-pulse flex flex-col items-center">
          <div className="w-12 h-12 bg-gray-200 rounded-full mb-4"></div>
          <div className="h-4 w-48 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (!product) return null;

  const isOutOfStock = product.stock_quantity === 0;

  return (
    <div className="bg-white min-h-screen pb-20">
      
      {/* 1. Breadcrumb */}
      <div className="bg-gray-50 border-b border-gray-100">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center text-xs text-gray-500 uppercase tracking-wider gap-2">
            <Link to="/" className="hover:text-brand-black transition-colors">Início</Link>
            <ChevronRight size={12} />
            <Link to="/catalogo" className="hover:text-brand-black transition-colors">Catálogo</Link>
            <ChevronRight size={12} />
            <span className="text-brand-gold font-bold truncate">{product.name}</span>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 xl:gap-20">
          
          {/* 2. Coluna Esquerda: Galeria */}
          <div className="space-y-6">
            <div className="relative aspect-square bg-gray-100 overflow-hidden rounded-sm group">
              <img 
                src={selectedImage || 'https://via.placeholder.com/600'} 
                alt={product.name}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 cursor-zoom-in"
              />
              {isOutOfStock && (
                <div className="absolute top-4 left-4 bg-gray-900 text-white text-xs uppercase px-3 py-1 tracking-widest font-bold">
                  Esgotado
                </div>
              )}
            </div>
            
            {/* Thumbnails */}
            {product.images && product.images.length > 1 && (
              <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
                {product.images.map((img, idx) => (
                  <button 
                    key={idx}
                    onClick={() => setSelectedImage(img)}
                    className={`
                      w-20 h-20 flex-shrink-0 bg-gray-100 overflow-hidden border-2 transition-all
                      ${selectedImage === img ? 'border-brand-black opacity-100' : 'border-transparent opacity-60 hover:opacity-100'}
                    `}
                  >
                    <img src={img} alt={`View ${idx}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 3. Coluna Direita: Informações */}
          <div className="flex flex-col">
            <div className="mb-2">
              <span className="text-brand-gold text-xs font-bold uppercase tracking-[0.2em]">
                {product.categories?.name || 'Prata 925'}
              </span>
            </div>
            
            <h1 className="text-3xl md:text-4xl font-serif text-brand-black mb-4 leading-tight">
              {product.name}
            </h1>

            <div className="flex items-end gap-4 mb-8">
              <span className="text-2xl font-medium text-gray-900">
                {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(product.price)}
              </span>
              <span className="text-sm text-gray-400 mb-1">
                em até 3x sem juros
              </span>
            </div>

            <p className="text-gray-600 leading-relaxed mb-8 font-light text-sm md:text-base">
              {product.description}
            </p>

            {/* Especificações */}
            <div className="bg-gray-50 p-6 rounded-sm mb-8 border border-gray-100">
              <h3 className="font-serif text-sm mb-4 text-gray-900">Detalhes da Joia</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between border-b border-gray-200 pb-2">
                  <span className="text-gray-500">Material</span>
                  <span className="text-gray-900 font-medium">Prata 925 Legítima</span>
                </div>
                {product.weight_g && (
                  <div className="flex justify-between border-b border-gray-200 pb-2">
                    <span className="text-gray-500">Peso Aproximado</span>
                    <span className="text-gray-900 font-medium">{product.weight_g}g</span>
                  </div>
                )}
                <div className="flex justify-between border-b border-gray-200 pb-2">
                  <span className="text-gray-500">Garantia</span>
                  <span className="text-gray-900 font-medium">Vitalícia (Teor da Prata)</span>
                </div>
              </div>
            </div>

            {/* Controles de Compra */}
            {!isOutOfStock ? (
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <span className="text-xs uppercase tracking-widest text-gray-500">Quantidade:</span>
                  <div className="flex items-center border border-gray-200 h-10">
                    <button 
                      onClick={() => handleQuantityChange(-1)}
                      className="w-10 h-full flex items-center justify-center hover:bg-gray-50 text-gray-600 disabled:opacity-50"
                      disabled={quantity <= 1}
                    >
                      <Minus size={14} />
                    </button>
                    <div className="w-12 h-full flex items-center justify-center text-sm font-medium border-l border-r border-gray-200">
                      {quantity}
                    </div>
                    <button 
                      onClick={() => handleQuantityChange(1)}
                      className="w-10 h-full flex items-center justify-center hover:bg-gray-50 text-gray-600 disabled:opacity-50"
                      disabled={quantity >= product.stock_quantity}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                  <span className="text-xs text-gray-400">
                    {product.stock_quantity} disponíveis
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
                  <button 
                    onClick={handleAddToCart}
                    className="flex items-center justify-center gap-2 bg-brand-black text-white h-12 uppercase text-xs font-bold tracking-widest hover:bg-brand-gold transition-all duration-300 shadow-sm"
                  >
                    <ShoppingBag size={18} />
                    Adicionar à Sacola
                  </button>
                  <button 
                    onClick={handleWhatsAppBuy}
                    className="flex items-center justify-center gap-2 border border-brand-black text-brand-black h-12 uppercase text-xs font-bold tracking-widest hover:bg-green-50 hover:text-green-700 hover:border-green-600 transition-all duration-300"
                  >
                    <MessageCircle size={18} />
                    Comprar via WhatsApp
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-red-50 text-red-800 p-4 text-center text-sm font-medium border border-red-100 rounded-sm">
                Produto temporariamente indisponível.
              </div>
            )}

            {/* Trust Signals */}
            <div className="mt-8 grid grid-cols-2 gap-4">
              <div className="flex items-center gap-3 text-gray-500">
                <Truck size={20} strokeWidth={1.5} />
                <span className="text-xs">Frete Grátis acima de R$ 299</span>
              </div>
              <div className="flex items-center gap-3 text-gray-500">
                <ShieldCheck size={20} strokeWidth={1.5} />
                <span className="text-xs">Garantia de Autenticidade</span>
              </div>
            </div>

          </div>
        </div>

        {/* 4. Produtos Relacionados */}
        {relatedProducts.length > 0 && (
          <div className="mt-24 pt-12 border-t border-gray-100">
            <h2 className="text-2xl font-serif text-brand-black mb-8 text-center">Você também pode gostar</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
              {relatedProducts.map(rel => (
                <Link to={`/produto/${rel.id}`} key={rel.id} className="group">
                  <div className="relative overflow-hidden mb-3 bg-gray-100 aspect-[4/5]">
                    <img 
                      src={rel.images?.[0] || 'https://via.placeholder.com/300'} 
                      alt={rel.name} 
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <h3 className="font-serif text-sm text-gray-900 group-hover:text-brand-gold truncate">{rel.name}</h3>
                  <p className="text-xs font-medium text-gray-500 mt-1">
                    {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(rel.price)}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};