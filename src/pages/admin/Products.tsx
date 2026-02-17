import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { 
  Plus, Search, Filter, Edit, Trash2, X, Upload, 
  Loader2, Check, AlertCircle, Image as ImageIcon 
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import { supabase } from '../../lib/supabaseClient';
import { Product, Category } from '../../types';

// --- Esquema de Validação (Zod) ---
const productSchema = z.object({
  name: z.string().min(3, 'Nome deve ter pelo menos 3 caracteres'),
  description: z.string().optional(),
  category_id: z.string().min(1, 'Selecione uma categoria'),
  price: z.coerce.number().min(0.01, 'Preço inválido'),
  stock_quantity: z.coerce.number().int().min(0, 'Estoque não pode ser negativo'),
  weight_g: z.coerce.number().min(0).optional(),
  is_featured: z.boolean(),
  is_active: z.boolean(),
});

type ProductFormData = z.infer<typeof productSchema>;

export const Products: React.FC = () => {
  // Estados de Controle de Interface
  const [view, setView] = useState<'list' | 'form'>('list');
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState<string | null>(null);

  // Estados de Dados
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // Estados de Filtro
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('');

  // Estados do Formulário (Upload)
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [existingImages, setExistingImages] = useState<string[]>([]);

  // Configuração do React Hook Form
  const { 
    register, 
    handleSubmit, 
    reset, 
    setValue,
    formState: { errors } 
  } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      is_active: true,
      is_featured: false,
      stock_quantity: 0,
      price: 0
    }
  });

  // --- Carregamento Inicial ---
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Buscar Produtos
      const { data: prodData, error: prodError } = await supabase
        .from('products')
        .select('*, categories(name)')
        .order('created_at', { ascending: false });
      
      if (prodError) throw prodError;
      setProducts(prodData as unknown as Product[]);

      // Buscar Categorias
      const { data: catData, error: catError } = await supabase
        .from('categories')
        .select('*');
      
      if (catError) throw catError;
      setCategories(catData || []);

    } catch (error) {
      console.error(error);
      toast.error('Erro ao carregar dados.');
    } finally {
      setLoading(false);
    }
  };

  // --- Ações do Formulário ---

  const handleCreateNew = () => {
    setEditingId(null);
    reset({
      name: '', description: '', price: 0, stock_quantity: 0, 
      weight_g: 0, is_active: true, is_featured: false, category_id: ''
    });
    setExistingImages([]);
    setPreviewUrls([]);
    setImageFiles([]);
    setView('form');
  };

  const handleEdit = (product: Product) => {
    setEditingId(product.id);
    reset({
      name: product.name,
      description: product.description,
      price: product.price,
      stock_quantity: product.stock_quantity,
      weight_g: product.weight_g,
      category_id: product.category_id,
      is_active: product.is_active,
      is_featured: product.is_featured,
    });
    setExistingImages(product.images || []);
    setPreviewUrls([]);
    setImageFiles([]);
    setView('form');
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      setImageFiles(prev => [...prev, ...filesArray]);
      
      // Criar previews
      const newPreviews = filesArray.map(file => URL.createObjectURL(file as Blob));
      setPreviewUrls(prev => [...prev, ...newPreviews]);
    }
  };

  const removePreview = (index: number) => {
    setPreviewUrls(prev => prev.filter((_, i) => i !== index));
    setImageFiles(prev => prev.filter((_, i) => i !== index));
  };

  const removeExistingImage = (urlToRemove: string) => {
    setExistingImages(prev => prev.filter(url => url !== urlToRemove));
  };

  const onSubmit = async (data: ProductFormData) => {
    setActionLoading(true);
    try {
      let finalImages = [...existingImages];

      // 1. Upload de novas imagens
      if (imageFiles.length > 0) {
        for (const file of imageFiles) {
          const fileExt = file.name.split('.').pop();
          const fileName = `${Math.random()}.${fileExt}`;
          const filePath = `${fileName}`;

          const { error: uploadError } = await supabase.storage
            .from('products')
            .upload(filePath, file);

          if (uploadError) throw uploadError;

          const { data: publicUrlData } = supabase.storage
            .from('products')
            .getPublicUrl(filePath);

          finalImages.push(publicUrlData.publicUrl);
        }
      }

      // 2. Salvar no Banco
      const payload = {
        ...data,
        images: finalImages
      };

      if (editingId) {
        // Update
        const { error } = await supabase
          .from('products')
          .update(payload)
          .eq('id', editingId);
        if (error) throw error;
        toast.success('Produto atualizado com sucesso!');
      } else {
        // Create
        const { error } = await supabase
          .from('products')
          .insert([payload]);
        if (error) throw error;
        toast.success('Produto criado com sucesso!');
      }

      // 3. Reset e Voltar
      fetchData();
      setView('list');

    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Erro ao salvar produto.');
    } finally {
      setActionLoading(false);
    }
  };

  // --- Ações de Exclusão ---
  const handleDelete = async (id: string) => {
    setActionLoading(true);
    try {
      const { error } = await supabase.from('products').delete().eq('id', id);
      if (error) throw error;
      
      toast.success('Produto excluído.');
      setDeleteModalOpen(null);
      fetchData();
    } catch (error) {
      toast.error('Erro ao excluir produto.');
    } finally {
      setActionLoading(false);
    }
  };

  // --- Filtros ---
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory ? p.category_id === filterCategory : true;
    return matchesSearch && matchesCategory;
  });


  // ---------------- RENDERIZAÇÃO ----------------

  if (loading && products.length === 0) {
    return <div className="p-10 flex justify-center"><Loader2 className="animate-spin" /></div>;
  }

  return (
    <div className="animate-fade-in pb-10">
      <Toaster position="top-right" />
      
      {view === 'list' && (
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-2xl font-serif text-brand-black">Produtos</h1>
              <p className="text-sm text-gray-500">Gerencie o catálogo da loja.</p>
            </div>
            <button 
              onClick={handleCreateNew}
              className="bg-brand-black text-white px-4 py-2 rounded-sm text-sm font-bold uppercase tracking-wide hover:bg-brand-gold transition-colors flex items-center gap-2"
            >
              <Plus size={16} /> Novo Produto
            </button>
          </div>

          {/* Barra de Filtros */}
          <div className="bg-white p-4 rounded-sm border border-gray-100 flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <input 
                type="text" 
                placeholder="Buscar por nome..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-sm text-sm focus:border-brand-black outline-none"
              />
              <Search className="absolute left-3 top-2.5 text-gray-400" size={16} />
            </div>
            <div className="relative w-full md:w-64">
              <select 
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-sm text-sm focus:border-brand-black outline-none appearance-none bg-white"
              >
                <option value="">Todas as Categorias</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
              <Filter className="absolute left-3 top-2.5 text-gray-400" size={16} />
            </div>
          </div>

          {/* Tabela */}
          <div className="bg-white border border-gray-100 rounded-sm overflow-hidden shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-500 font-medium border-b border-gray-100">
                <tr>
                  <th className="px-6 py-4">Produto</th>
                  <th className="px-6 py-4">Categoria</th>
                  <th className="px-6 py-4">Preço</th>
                  <th className="px-6 py-4">Estoque</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredProducts.map(product => (
                  <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gray-100 rounded-sm overflow-hidden flex-shrink-0">
                          {product.images?.[0] ? (
                            <img src={product.images[0]} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-300"><ImageIcon size={16} /></div>
                          )}
                        </div>
                        <span className="font-medium text-gray-900 line-clamp-1">{product.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      {product.categories?.name || '-'}
                    </td>
                    <td className="px-6 py-4 font-medium text-gray-900">
                      {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(product.price)}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`${product.stock_quantity < 5 ? 'text-red-600 font-bold' : 'text-gray-600'}`}>
                        {product.stock_quantity}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {product.is_active ? (
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-green-100 text-green-700 text-xs font-bold uppercase tracking-wider">
                          <span className="w-1.5 h-1.5 rounded-full bg-green-600"></span> Ativo
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-gray-100 text-gray-600 text-xs font-bold uppercase tracking-wider">
                          Inativo
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={() => handleEdit(product)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-sm transition-colors"
                          title="Editar"
                        >
                          <Edit size={16} />
                        </button>
                        <button 
                          onClick={() => setDeleteModalOpen(product.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-sm transition-colors"
                          title="Excluir"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredProducts.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-10 text-center text-gray-400">
                      Nenhum produto encontrado.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {view === 'form' && (
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-serif text-brand-black">
              {editingId ? 'Editar Produto' : 'Novo Produto'}
            </h1>
            <button 
              onClick={() => setView('list')} 
              className="text-gray-500 hover:text-brand-black text-sm underline"
            >
              Cancelar e Voltar
            </button>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="bg-white p-8 rounded-sm shadow-sm border border-gray-100">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              
              {/* Coluna 1: Dados Básicos */}
              <div className="space-y-6">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">Nome do Produto</label>
                  <input 
                    {...register('name')}
                    className="w-full bg-gray-50 border border-gray-200 p-3 text-sm focus:border-brand-black outline-none transition-colors"
                    placeholder="Ex: Anel Solitário"
                  />
                  {errors.name && <span className="text-red-500 text-xs">{errors.name.message}</span>}
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">Categoria</label>
                  <select 
                    {...register('category_id')}
                    className="w-full bg-gray-50 border border-gray-200 p-3 text-sm focus:border-brand-black outline-none"
                  >
                    <option value="">Selecione...</option>
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                  {errors.category_id && <span className="text-red-500 text-xs">{errors.category_id.message}</span>}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">Preço (R$)</label>
                    <input 
                      type="number"
                      step="0.01"
                      {...register('price')}
                      className="w-full bg-gray-50 border border-gray-200 p-3 text-sm focus:border-brand-black outline-none"
                    />
                    {errors.price && <span className="text-red-500 text-xs">{errors.price.message}</span>}
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">Estoque</label>
                    <input 
                      type="number"
                      {...register('stock_quantity')}
                      className="w-full bg-gray-50 border border-gray-200 p-3 text-sm focus:border-brand-black outline-none"
                    />
                    {errors.stock_quantity && <span className="text-red-500 text-xs">{errors.stock_quantity.message}</span>}
                  </div>
                </div>

                <div>
                   <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">Peso (gramas)</label>
                    <input 
                      type="number"
                      step="0.1"
                      {...register('weight_g')}
                      className="w-full bg-gray-50 border border-gray-200 p-3 text-sm focus:border-brand-black outline-none"
                    />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">Descrição</label>
                  <textarea 
                    {...register('description')}
                    rows={4}
                    className="w-full bg-gray-50 border border-gray-200 p-3 text-sm focus:border-brand-black outline-none resize-none"
                  />
                </div>
              </div>

              {/* Coluna 2: Mídia e Configs */}
              <div className="space-y-6">
                
                {/* Upload Area */}
                <div className="border-2 border-dashed border-gray-200 rounded-sm p-6 text-center hover:bg-gray-50 transition-colors">
                  <div className="mb-4 text-gray-400 mx-auto w-12 h-12 flex items-center justify-center bg-gray-100 rounded-full">
                    <Upload size={24} />
                  </div>
                  <label className="cursor-pointer">
                    <span className="bg-brand-black text-white px-4 py-2 text-xs font-bold uppercase tracking-widest rounded-sm hover:bg-brand-gold transition-colors">
                      Selecionar Fotos
                    </span>
                    <input 
                      type="file" 
                      multiple 
                      accept="image/*" 
                      className="hidden" 
                      onChange={handleImageSelect}
                    />
                  </label>
                  <p className="text-xs text-gray-400 mt-2">PNG, JPG até 5MB</p>
                </div>

                {/* Preview Grid */}
                <div className="grid grid-cols-4 gap-2">
                  {/* Imagens Existentes */}
                  {existingImages.map((url, idx) => (
                    <div key={`existing-${idx}`} className="relative group aspect-square bg-gray-100 rounded-sm overflow-hidden">
                      <img src={url} alt="Preview" className="w-full h-full object-cover" />
                      <button 
                        type="button"
                        onClick={() => removeExistingImage(url)}
                        className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                  {/* Novas Imagens */}
                  {previewUrls.map((url, idx) => (
                    <div key={`new-${idx}`} className="relative group aspect-square bg-gray-100 rounded-sm overflow-hidden border-2 border-brand-gold">
                      <img src={url} alt="Preview" className="w-full h-full object-cover" />
                      <button 
                        type="button"
                        onClick={() => removePreview(idx)}
                        className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Toggles */}
                <div className="bg-gray-50 p-6 rounded-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-gray-900">Produto Ativo</h4>
                      <p className="text-xs text-gray-500">Visível no catálogo da loja</p>
                    </div>
                    <input 
                      type="checkbox" 
                      {...register('is_active')}
                      className="w-5 h-5 accent-brand-black"
                    />
                  </div>
                  <hr className="border-gray-200" />
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-gray-900">Destaque</h4>
                      <p className="text-xs text-gray-500">Aparece na página inicial</p>
                    </div>
                    <input 
                      type="checkbox" 
                      {...register('is_featured')}
                      className="w-5 h-5 accent-brand-gold"
                    />
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-4 pt-4">
                  <button 
                    type="button" 
                    onClick={() => setView('list')}
                    className="flex-1 py-3 border border-gray-300 text-gray-700 text-xs font-bold uppercase tracking-widest hover:bg-gray-50 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button 
                    type="submit" 
                    disabled={actionLoading}
                    className="flex-1 py-3 bg-brand-black text-white text-xs font-bold uppercase tracking-widest hover:bg-brand-gold transition-colors flex items-center justify-center gap-2 disabled:opacity-70"
                  >
                    {actionLoading ? <Loader2 className="animate-spin" size={16} /> : <Check size={16} />}
                    Salvar Produto
                  </button>
                </div>

              </div>
            </div>
          </form>
        </div>
      )}

      {/* Modal de Exclusão */}
      {deleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-sm p-8 max-w-sm w-full text-center shadow-xl animate-fade-in">
            <div className="w-16 h-16 bg-red-100 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertCircle size={32} />
            </div>
            <h3 className="text-xl font-serif text-gray-900 mb-2">Confirmar Exclusão</h3>
            <p className="text-gray-500 text-sm mb-6">
              Tem certeza que deseja excluir este produto? Esta ação não pode ser desfeita.
            </p>
            <div className="flex gap-3">
              <button 
                onClick={() => setDeleteModalOpen(null)}
                className="flex-1 py-3 border border-gray-200 text-gray-700 text-xs font-bold uppercase tracking-widest hover:bg-gray-50"
              >
                Cancelar
              </button>
              <button 
                onClick={() => handleDelete(deleteModalOpen)}
                disabled={actionLoading}
                className="flex-1 py-3 bg-red-600 text-white text-xs font-bold uppercase tracking-widest hover:bg-red-700 flex items-center justify-center"
              >
                {actionLoading ? <Loader2 className="animate-spin" size={16} /> : 'Excluir'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
