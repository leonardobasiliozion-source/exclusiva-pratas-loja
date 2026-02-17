import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { CartItem, Product, User } from '../types';

interface AppState {
  // Cart State
  cart: CartItem[];
  isCartOpen: boolean; // Novo estado para controlar o Drawer
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  cartTotal: () => number;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;

  // Auth State
  user: User | null;
  login: (email: string, role: 'admin' | 'customer') => void;
  logout: () => void;
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      cart: [],
      user: null,
      isCartOpen: false,

      // Cart Actions
      addToCart: (product) => {
        set((state) => {
          const existing = state.cart.find(item => item.id === product.id);
          if (existing) {
            return {
              cart: state.cart.map(item => 
                item.id === product.id 
                  ? { ...item, quantity: item.quantity + 1 } 
                  : item
              ),
              isCartOpen: true // Abre o carrinho automaticamente ao adicionar
            };
          }
          return { 
            cart: [...state.cart, { ...product, quantity: 1 }],
            isCartOpen: true // Abre o carrinho automaticamente ao adicionar
          };
        });
      },

      removeFromCart: (productId) => set((state) => ({
        cart: state.cart.filter(item => item.id !== productId)
      })),

      updateQuantity: (productId, quantity) => set((state) => ({
        cart: state.cart.map(item => 
          item.id === productId ? { ...item, quantity: Math.max(0, quantity) } : item
        ).filter(item => item.quantity > 0)
      })),

      clearCart: () => set({ cart: [] }),

      cartTotal: () => {
        const { cart } = get();
        return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
      },

      // Drawer Controls
      openCart: () => set({ isCartOpen: true }),
      closeCart: () => set({ isCartOpen: false }),
      toggleCart: () => set((state) => ({ isCartOpen: !state.isCartOpen })),

      // Auth Actions
      login: (email, role) => set({
        user: { id: '1', email, role }
      }),

      logout: () => set({ user: null })
    }),
    {
      name: 'exclusiva-pratas-storage', // Nome da chave no localStorage
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ cart: state.cart, user: state.user }), // Não persistir 'isCartOpen'
    }
  )
);