export interface Category {
  id: string;
  name: string;
  description?: string;
  icon?: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  images: string[];     // Agora é um array de URLs (do Supabase)
  category_id?: string; // Chave estrangeira
  stock_quantity: number; // Nome da coluna no banco
  weight_g?: number;
  is_featured: boolean;
  is_active: boolean;
  created_at?: string;
  // Propriedade opcional para quando fizermos join com categorias
  categories?: {
    name: string;
  };
}

export interface CartItem extends Product {
  quantity: number;
}

export interface User {
  id: string;
  email: string;
  role: 'admin' | 'customer';
}

export enum PaymentMethod {
  CREDIT_CARD = 'credit_card',
  PIX = 'pix',
}

export interface StoreSettings {
  id: number;
  banner_home_url: string;
  banner_home_title: string;
  banner_home_subtitle: string;
  promo_active: boolean;
  promo_text: string;
  logo_url?: string;
}