import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Save, Upload, Loader2, Image as ImageIcon, LayoutTemplate } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import { supabase } from '../../lib/supabaseClient';
import { StoreSettings } from '../../types';

export const Settings: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [bannerPreview, setBannerPreview] = useState<string | null>(null);

  const { register, handleSubmit, setValue, watch } = useForm<StoreSettings>();

  // Carregar configurações atuais
  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('store_settings')
        .select('*')
        .single(); // Esperamos apenas uma linha (ID 1)

      if (error && error.code !== 'PGRST116') throw error;

      if (data) {
        setValue('banner_home_title', data.banner_home_title);
        setValue('banner_home_subtitle', data.banner_home_subtitle);
        setValue('banner_home_url', data.banner_home_url);
        setValue('promo_active', data.promo_active);
        setValue('promo_text', data.promo_text);
        
        setBannerPreview(data.banner_home_url);
      }
    } catch (error) {
      console.error(error);
      toast.error('Erro ao carregar configurações.');
    } finally {
      setLoading(false);
    }
  };

  // Upload de Imagem
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const toastId = toast.loading('Enviando imagem...');
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `settings/banner-${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('products') // Reutilizando bucket products para simplificar
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from('products').getPublicUrl(fileName);
      
      setValue('banner_home_url', data.publicUrl);
      setBannerPreview(data.publicUrl);
      toast.success('Imagem carregada!', { id: toastId });
    } catch (error) {
      console.error(error);
      toast.error('Erro no upload.', { id: toastId });
    }
  };

  // Salvar no Banco
  const onSubmit = async (data: StoreSettings) => {
    setSaving(true);
    try {
      // Usamos upsert para criar se não existir ou atualizar se existir (ID 1 fixo)
      const payload = { ...data, id: 1 };
      
      const { error } = await supabase
        .from('store_settings')
        .upsert(payload);

      if (error) throw error;
      toast.success('Configurações salvas com sucesso!');
    } catch (error) {
      console.error(error);
      toast.error('Erro ao salvar.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-10 flex justify-center"><Loader2 className="animate-spin" /></div>;
  }

  return (
    <div className="max-w-4xl mx-auto animate-fade-in pb-20">
      <Toaster position="top-right" />
      
      <div className="mb-8">
        <h1 className="text-2xl font-serif text-brand-black">Configurações da Loja</h1>
        <p className="text-sm text-gray-500">Personalize a aparência e mensagens da página inicial.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        
        {/* Seção Banner Principal */}
        <div className="bg-white p-8 rounded-sm shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 mb-6 border-b border-gray-100 pb-2">
            <ImageIcon className="text-brand-gold" size={20} />
            <h2 className="text-lg font-serif text-gray-800">Banner da Home</h2>
          </div>

          <div className="space-y-6">
            {/* Preview da Imagem */}
            <div className="relative w-full h-64 bg-gray-100 rounded-sm overflow-hidden border-2 border-dashed border-gray-200 group">
              {bannerPreview ? (
                <img src={bannerPreview} alt="Banner Preview" className="w-full h-full object-cover" />
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-gray-400">
                  <LayoutTemplate size={48} />
                  <span className="text-sm mt-2">Sem banner definido</span>
                </div>
              )}
              
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <label className="cursor-pointer bg-white text-brand-black px-6 py-3 rounded-sm font-bold text-xs uppercase tracking-widest hover:bg-brand-gold hover:text-white transition-colors flex items-center gap-2">
                  <Upload size={16} /> Alterar Imagem
                  <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                </label>
              </div>
            </div>
            <p className="text-xs text-gray-400 text-center">Recomendado: 1920x800px (JPG/PNG)</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">Título Principal</label>
                <textarea 
                  {...register('banner_home_title')}
                  rows={3}
                  className="w-full bg-gray-50 border border-gray-200 p-3 text-sm focus:border-brand-black outline-none resize-none"
                  placeholder="Ex: Prata 925 Legítima"
                />
                <p className="text-xs text-gray-400 mt-1">Use "Enter" para quebrar a linha.</p>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">Subtítulo</label>
                <textarea 
                  {...register('banner_home_subtitle')}
                  rows={3}
                  className="w-full bg-gray-50 border border-gray-200 p-3 text-sm focus:border-brand-black outline-none resize-none"
                  placeholder="Ex: Design minimalista e acabamento impecável."
                />
              </div>
            </div>
          </div>
        </div>

        {/* Seção Promoção */}
        <div className="bg-white p-8 rounded-sm shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 mb-6 border-b border-gray-100 pb-2">
            <LayoutTemplate className="text-brand-gold" size={20} />
            <h2 className="text-lg font-serif text-gray-800">Barra de Promoção (Topo)</h2>
          </div>

          <div className="space-y-6">
            <div className="flex items-center justify-between bg-gray-50 p-4 rounded-sm">
              <div>
                <h4 className="text-sm font-bold text-gray-900">Ativar Barra Promocional</h4>
                <p className="text-xs text-gray-500">Exibe a faixa preta no topo do site</p>
              </div>
              <input 
                type="checkbox" 
                {...register('promo_active')}
                className="w-5 h-5 accent-brand-black"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">Texto da Promoção</label>
              <input 
                {...register('promo_text')}
                className="w-full bg-gray-50 border border-gray-200 p-3 text-sm focus:border-brand-black outline-none"
                placeholder="Ex: Frete Grátis acima de R$ 299"
              />
            </div>
          </div>
        </div>

        {/* Botão Salvar */}
        <div className="flex justify-end">
          <button 
            type="submit" 
            disabled={saving}
            className="bg-brand-black text-white px-8 py-4 text-xs font-bold uppercase tracking-widest hover:bg-brand-gold transition-colors flex items-center gap-2 disabled:opacity-70"
          >
            {saving ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
            Salvar Alterações
          </button>
        </div>

      </form>
    </div>
  );
};