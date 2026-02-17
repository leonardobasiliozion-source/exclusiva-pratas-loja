import { Product, Category, User } from '../types';

// Categorias Mock
export const mockCategories: Category[] = [
  { id: 'cat-1', name: 'Colares', icon: 'sparkles' },
  { id: 'cat-2', name: 'Anéis', icon: 'circle' },
  { id: 'cat-3', name: 'Brincos', icon: 'star' },
  { id: 'cat-4', name: 'Pulseiras', icon: 'link' },
  { id: 'cat-5', name: 'Conjuntos', icon: 'layers' }
];

// Produtos Mock (Prata 925)
export const mockProducts: Product[] = [
  {
    id: '1',
    name: 'Colar Ponto de Luz Zircônia',
    price: 89.90,
    description: 'A delicadeza clássica. Colar em Prata 925 legítima com corrente veneziana de 45cm e pingente de zircônia cristal de alto brilho. Ideal para o dia a dia.',
    category_id: 'cat-1',
    categories: { name: 'Colares' },
    images: ['https://images.unsplash.com/photo-1599643478518-17488fbbcd75?auto=format&fit=crop&q=80&w=800'],
    stock_quantity: 15,
    is_featured: true,
    is_active: true,
    weight_g: 2.5
  },
  {
    id: '2',
    name: 'Anel Solitário Classic',
    price: 129.90,
    description: 'O símbolo da elegância. Anel solitário com design atemporal, acabamento polido espelhado e pedra central cravejada com segurança. Prata 925 maciça.',
    category_id: 'cat-2',
    categories: { name: 'Anéis' },
    images: ['https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&q=80&w=800'],
    stock_quantity: 8,
    is_featured: true,
    is_active: true,
    weight_g: 3.2
  },
  {
    id: '3',
    name: 'Brinco Argola Torcida M',
    price: 79.90,
    description: 'Modernidade e leveza. Argola de tamanho médio com design torcido que reflete a luz de forma única. Fecho clique seguro e confortável.',
    category_id: 'cat-3',
    categories: { name: 'Brincos' },
    images: ['https://images.unsplash.com/photo-1635767798638-3e2523c01e39?auto=format&fit=crop&q=80&w=800'],
    stock_quantity: 20,
    is_featured: false,
    is_active: true,
    weight_g: 1.8
  },
  {
    id: '4',
    name: 'Pulseira Elo Português Grossa',
    price: 159.90,
    description: 'Presença marcante. Pulseira em elo português robusto, traz sofisticação para qualquer look. Possui extensor para ajuste de tamanho.',
    category_id: 'cat-4',
    categories: { name: 'Pulseiras' },
    images: ['https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&q=80&w=800'],
    stock_quantity: 5,
    is_featured: true,
    is_active: true,
    weight_g: 5.5
  },
  {
    id: '5',
    name: 'Conjunto Gota Fusion Esmeralda',
    price: 249.90,
    description: 'Luxo acessível. Conjunto completo (Colar + Brincos) com pedra fusion na cor esmeralda colombiana. Acabamento premium em ródio branco.',
    category_id: 'cat-5',
    categories: { name: 'Conjuntos' },
    images: ['https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&q=80&w=800'],
    stock_quantity: 3,
    is_featured: true,
    is_active: true,
    weight_g: 6.0
  },
  {
    id: '6',
    name: 'Anel Regulável Folhas',
    price: 65.00,
    description: 'Natureza e estilo. Anel com design aberto e ajustável, moldado no formato de folhas entrelaçadas. Perfeito para usar no dedo indicador ou polegar.',
    category_id: 'cat-2',
    categories: { name: 'Anéis' },
    images: ['https://images.unsplash.com/photo-1603561591411-07134e71a2a9?auto=format&fit=crop&q=80&w=800'],
    stock_quantity: 12,
    is_featured: false,
    is_active: true,
    weight_g: 2.1
  }
];

// Clientes Mock
export const mockCustomers = [
  {
    id: 'cust-1',
    full_name: 'Ana Souza',
    email: 'ana@cliente.com',
    phone: '(11) 99999-9999',
    city: 'São Paulo',
    state: 'SP',
    total_spent: 450.00
  },
  {
    id: 'cust-2',
    full_name: 'Carlos Oliveira',
    email: 'carlos@cliente.com',
    phone: '(21) 98888-8888',
    city: 'Rio de Janeiro',
    state: 'RJ',
    total_spent: 129.90
  }
];