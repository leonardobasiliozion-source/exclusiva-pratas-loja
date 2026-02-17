import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { 
  Search, Filter, ChevronDown, X, SlidersHorizontal, 
  ChevronLeft, ChevronRight, ShoppingBag 
} from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { Product, Category } from '../types';
import { useStore } from '../store/useStore';
import { mockProducts, mockCategories } from '../services/mockData';

// Componente Skeleton para Loading
const ProductSkeleton = () => (
  <div className="animate-pulse">
    <div className="bg-gray-200 aspect-square w-full mb-4"></div>
    <div className="h-4 bg-gray-200 w-3/4 mb-2"></div>
    <div className="h-4 bg-gray-200 w-1/2"></div>
  </div>
);

export const Catalogo: React.FC = () => {
  const { addToCart } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  // Estados de Dados
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalProducts, setTotalProducts] = useState(0);

  // Estados de Filtro
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(searchParams.get('category'));
  const [priceRange, setPriceRange] = useState({ min: '', max: '' });
  const [sortOrder, setSortOrder] = useState('newest'); // newest, price_asc, price_desc
  const [page, setPage] = useState(1);
  const ITEMS_PER_PAGE = 12;

  // Estado UI
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // 1. Carregar Categorias
  useEffect(() => {
    const fetchCategories = async () => {
      const { data } = await supabase.from('categories').select('*');
      if (data && data.length > 0) {
        setCategories(data);
      } else {
        setCategories(mockCategories);
      }
    };
    fetchCategories();
  }, []);

  // 2. Carregar Produtos com Filtros
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        let query = supabase
          .from('products')
          .select('*, categories(name)', { count: 'exact' })
          .eq('is_active', true);

        // Filtros
        if (selectedCategory) {
          query = query.eq('category_id', selectedCategory);
        }
        if (priceRange.min) {
          query = query.gte('price', parseFloat(priceRange.min));
        }
        if (priceRange.max) {
          query = query.lte('price', parseFloat(priceRange.max));
        }
        if (searchTerm) {
          query = query.ilike('name', `%${searchTerm}%`);
        }

        // Ordenação
        switch (sortOrder) {
          case 'price_asc':
            query = query.order('price', { ascending: true });
            break;
          case 'price_desc':
            query = query.order('price', { ascending: false });
            break;
          case 'newest':
          default:
            query = query.order('created_at', { ascending: false });
            break;
        }

        // Paginação
        const from = (page - 1) * ITEMS_PER_PAGE;
        const to = from + ITEMS_PER_PAGE - 1;
        query = query.range(from, to);

        const { data, count, error } = await query;

        if (error) throw error;

        // Lógica de Fallback (Mock Data) se o banco estiver vazio ou der erro na conexão
        if (!data || data.length === 0) {
           // Filtro manual no mockData para simular o comportamento
           let filteredMock = [...mockProducts];
           if (selectedCategory) filteredMock = filteredMock.filter(p => p.category_id === selectedCategory);
           if (searchTerm) filteredMock = filteredMock.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));
           if (sortOrder === 'price_asc') filteredMock.sort((a,b) => a.price - b.price);
           if (sortOrder === 'price_desc') filteredMock.sort((a,b) => b.price - a.price);
           
           setProducts(filteredMock);
           setTotalProducts(filteredMock.length);
        } else {
           setProducts(data as unknown as Product[]);
           setTotalProducts(count || 0);
        }

      } catch (error) {
        console.error('Erro ao buscar produtos:', error);
        setProducts(mockProducts); // Fallback final
        setTotalProducts(mockProducts.length);
      } finally {
        setLoading(false);
      }
    };

    // Debounce na busca
    const timeoutId = setTimeout(() => {
      fetchProducts();
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [selectedCategory, priceRange, searchTerm, sortOrder, page]);

  // Handlers
  const handleCategorySelect = (catId: string | null) => {
    setSelectedCategory(catId);
    setPage(1); // Resetar página ao filtrar
    if (catId) setSearchParams({ category: catId });
    else setSearchParams({});
  };

  const clearFilters = () => {
    setSelectedCategory(null);
    setPriceRange({ min: '', max: '' });
    setSearchTerm('');
    setSearchParams({});
    setPage(1);
  };

  return (
    <div className="bg-white min-h-screen">
      
      {/* Header da Coleção */}
      <div className="bg-gray-50 py-16 border-b border-gray-100">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-serif text-brand-black mb-4">Coleção</h1>
          <p className="text-gray-500 font-light max-w-xl mx-auto">
            Explore nossa seleção exclusiva de joias em Prata 925. 
            Cada peça conta uma história de elegância e sofisticação.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="flex flex-col lg:flex-row gap-12">
          
          {/* Sidebar de Filtros (Desktop) */}
          <aside className={`
            lg:w-64 flex-shrink-0 
            ${showMobileFilters ? 'fixed inset-0 z-50 bg-white p-6 overflow-y-auto' : 'hidden lg:block'}
          `}>
            <div className="flex justify-between items-center lg:hidden mb-8">
              <h2 className="text-xl font-serif">Filtros</h2>
              <button onClick={() => setShowMobileFilters(false)}><X size={24} /></button>
            </div>

            {/* Busca */}
            <div className="mb-10">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Buscar peça..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full border-b border-gray-300 py-2 pl-2 pr-8 text-sm focus:border-brand-black outline-none bg-transparent"
                />
                <Search className="absolute right-0 top-2 text-gray-400" size={16} />
              </div>
            </div>

            {/* Categorias */}
            <div className="mb-10">
              <h3 className="font-serif text-lg mb-4 text-brand-black">Categorias</h3>
              <ul className="space-y-3">
                <li>
                  <button 
                    onClick={() => handleCategorySelect(null)}
                    className={`text-sm hover:text-brand-gold transition-colors ${!selectedCategory ? 'font-bold text-brand-black' : 'text-gray-500'}`}
                  >
                    Todas as Joias
                  </button>
                </li>
                {categories.map(cat => (
                  <li key={cat.id}>
                    <button 
                      onClick={() => handleCategorySelect(cat.id)}
                      className={`text-sm hover:text-brand-gold transition-colors ${selectedCategory === cat.id ? 'font-bold text-brand-black' : 'text-gray-500'}`}
                    >
                      {cat.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Preço */}
            <div className="mb-10">
              <h3 className="font-serif text-lg mb-4 text-brand-black">Faixa de Preço</h3>
              <div className="flex items-center gap-2">
                <input 
                  type="number" 
                  placeholder="Min" 
                  value={priceRange.min}
                  onChange={(e) => setPriceRange({ ...priceRange, min: e.target.value })}
                  className="w-full bg-gray-50 border border-gray-200 p-2 text-sm outline-none focus:border-gray-400"
                />
                <span className="text-gray-400">-</span>
                <input 
                  type="number" 
                  placeholder="Max" 
                  value={priceRange.max}
                  onChange={(e) => setPriceRange({ ...priceRange, max: e.target.value })}
                  className="w-full bg-gray-50 border border-gray-200 p-2 text-sm outline-none focus:border-gray-400"
                />
              </div>
            </div>

            <button 
              onClick={clearFilters}
              className="text-xs uppercase tracking-widest text-gray-400 hover:text-brand-black border-b border-gray-200 pb-1"
            >
              Limpar Filtros
            </button>
          </aside>

          {/* Área Principal */}
          <main className="flex-1">
            
            {/* Top Bar: Ordenação e Mobile Toggle */}
            <div className="flex flex-col sm:flex-row justify-between items-center mb-8 pb-4 border-b border-gray-100 gap-4">
              
              <div className="text-sm text-gray-500">
                Mostrando <span className="font-bold text-brand-black">{products.length}</span> de <span className="font-bold text-brand-black">{totalProducts}</span> produtos
              </div>

              <div className="flex items-center gap-4">
                <button 
                  className="lg:hidden flex items-center gap-2 text-sm font-medium"
                  onClick={() => setShowMobileFilters(true)}
                >
                  <Filter size={16} /> Filtros
                </button>

                <div className="relative group">
                  <div className="flex items-center gap-2 text-sm cursor-pointer hover:text-brand-gold">
                    <span className="text-gray-500">Ordenar por:</span>
                    <select 
                      value={sortOrder}
                      onChange={(e) => setSortOrder(e.target.value)}
                      className="appearance-none bg-transparent font-medium outline-none cursor-pointer pr-4"
                    >
                      <option value="newest">Lançamentos</option>
                      <option value="price_asc">Menor Preço</option>
                      <option value="price_desc">Maior Preço</option>
                    </select>
                    <ChevronDown size={14} className="pointer-events-none absolute right-0" />
                  </div>
                </div>
              </div>
            </div>

            {/* Grid de Produtos */}
            {loading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-x-8 gap-y-12">
                {[...Array(8)].map((_, i) => <ProductSkeleton key={i} />)}
              </div>
            ) : products.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-12">
                {products.map((product) => (
                  <div key={product.id} className="group flex flex-col">
                    <div className="relative overflow-hidden mb-4 bg-gray-100 aspect-square">
                      <img 
                        src={product.images && product.images[0] ? product.images[0] : 'https://via.placeholder.com/400'} 
                        alt={product.name}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      
                      {/* Badge de Estoque */}
                      {product.stock_quantity === 0 && (
                        <div className="absolute top-2 right-2 bg-gray-900 text-white text-[10px] uppercase px-2 py-1 tracking-widest">
                          Esgotado
                        </div>
                      )}
                      
                      {product.stock_quantity > 0 && product.stock_quantity <= 3 && (
                        <div className="absolute top-2 right-2 bg-brand-gold text-white text-[10px] uppercase px-2 py-1 tracking-widest">
                          Últimas Peças
                        </div>
                      )}

                      {/* Botão Hover */}
                      {product.stock_quantity > 0 && (
                        <button 
                          onClick={() => addToCart(product)}
                          className="absolute bottom-4 right-4 bg-white p-3 rounded-full shadow-sm translate-y-20 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 hover:bg-brand-black hover:text-white"
                          title="Adicionar à Sacola"
                        >
                          <ShoppingBag size={18} />
                        </button>
                      )}
                    </div>
                    
                    <div>
                      <h3 className="font-serif text-base mb-1 group-hover:text-brand-gold transition-colors truncate">
                        {product.name}
                      </h3>
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium text-gray-900">
                          {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(product.price)}
                        </span>
                        <span className="text-[10px] text-gray-400 uppercase tracking-widest">
                          {product.categories?.name}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-gray-50 border border-gray-100">
                <div className="mb-4 text-gray-300 flex justify-center"><SlidersHorizontal size={48} /></div>
                <h3 className="font-serif text-xl mb-2">Nenhum produto encontrado</h3>
                <p className="text-gray-500 mb-6 max-w-md mx-auto">
                  Não encontramos joias com os filtros selecionados. Tente ajustar o preço ou categoria.
                </p>
                <button 
                  onClick={clearFilters}
                  className="bg-brand-black text-white px-8 py-3 text-xs uppercase tracking-widest hover:bg-brand-gold transition-colors"
                >
                  Limpar Filtros
                </button>
              </div>
            )}

            {/* Paginação Minimalista */}
            {totalProducts > ITEMS_PER_PAGE && (
              <div className="mt-16 flex justify-center items-center gap-4">
                <button 
                  disabled={page === 1}
                  onClick={() => setPage(p => p - 1)}
                  className="p-2 border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft size={16} />
                </button>
                
                <span className="text-sm tracking-widest font-medium text-gray-900">
                  Página {page} de {Math.ceil(totalProducts / ITEMS_PER_PAGE)}
                </span>

                <button 
                  disabled={page >= Math.ceil(totalProducts / ITEMS_PER_PAGE)}
                  onClick={() => setPage(p => p + 1)}
                  className="p-2 border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            )}

          </main>
        </div>
      </div>
    </div>
  );
};