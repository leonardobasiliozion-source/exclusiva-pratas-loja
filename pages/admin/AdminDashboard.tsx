import React, { useState } from 'react';
import { useStore } from '../../store/useStore';
import { mockProducts } from '../../services/mockData';
import { Package, Users, DollarSign, Plus, Edit, Trash } from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const { user } = useStore();
  const [activeTab, setActiveTab] = useState<'overview' | 'products'>('overview');

  // Simple formatting helper
  const formatMoney = (val: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  if (user?.role !== 'admin') {
    return <div className="p-10 text-center text-red-500">Acesso Negado</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-brand-black text-white h-screen sticky top-0 hidden md:block">
        <div className="p-6">
          <h2 className="text-xl font-serif mb-8 text-brand-gold">Exclusiva Admin</h2>
          <nav className="space-y-4">
            <button 
              onClick={() => setActiveTab('overview')}
              className={`w-full text-left px-4 py-3 rounded-sm transition-colors ${activeTab === 'overview' ? 'bg-gray-800 text-white' : 'text-gray-400 hover:text-white'}`}
            >
              Visão Geral
            </button>
            <button 
              onClick={() => setActiveTab('products')}
              className={`w-full text-left px-4 py-3 rounded-sm transition-colors ${activeTab === 'products' ? 'bg-gray-800 text-white' : 'text-gray-400 hover:text-white'}`}
            >
              Produtos
            </button>
          </nav>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-serif text-gray-800">
            {activeTab === 'overview' ? 'Painel de Controle' : 'Gerenciar Produtos'}
          </h1>
        </div>

        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-gray-500 text-sm uppercase tracking-wide">Vendas Totais</h3>
                <DollarSign className="text-brand-gold" size={20} />
              </div>
              <p className="text-3xl font-bold text-gray-800">R$ 12.450,00</p>
              <p className="text-green-500 text-xs mt-2">+15% este mês</p>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-gray-500 text-sm uppercase tracking-wide">Pedidos</h3>
                <Package className="text-brand-gold" size={20} />
              </div>
              <p className="text-3xl font-bold text-gray-800">48</p>
              <p className="text-gray-400 text-xs mt-2">12 aguardando envio</p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-gray-500 text-sm uppercase tracking-wide">Clientes</h3>
                <Users className="text-brand-gold" size={20} />
              </div>
              <p className="text-3xl font-bold text-gray-800">1.203</p>
              <p className="text-green-500 text-xs mt-2">+8 novos hoje</p>
            </div>
          </div>
        )}

        {activeTab === 'products' && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-100">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
              <h3 className="font-bold text-gray-700">Inventário</h3>
              <button className="bg-brand-gold text-white px-4 py-2 rounded-sm text-sm flex items-center gap-2 hover:bg-amber-600 transition-colors">
                <Plus size={16} /> Novo Produto
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-gray-500 uppercase tracking-wider">
                  <tr>
                    <th className="px-6 py-4 font-medium">Produto</th>
                    <th className="px-6 py-4 font-medium">Preço</th>
                    <th className="px-6 py-4 font-medium">Estoque</th>
                    <th className="px-6 py-4 font-medium">Categoria</th>
                    <th className="px-6 py-4 font-medium text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {mockProducts.map((product) => (
                    <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <img 
                            src={product.images && product.images[0] ? product.images[0] : 'https://via.placeholder.com/50'} 
                            alt="" 
                            className="w-10 h-10 rounded-sm object-cover bg-gray-200" 
                          />
                          <span className="font-medium text-gray-900">{product.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-600">{formatMoney(product.price)}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-full text-xs ${product.stock_quantity < 5 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                          {product.stock_quantity} un
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-600">{product.categories?.name || '-'}</td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button className="p-1 text-gray-400 hover:text-blue-500"><Edit size={16} /></button>
                          <button className="p-1 text-gray-400 hover:text-red-500"><Trash size={16} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};