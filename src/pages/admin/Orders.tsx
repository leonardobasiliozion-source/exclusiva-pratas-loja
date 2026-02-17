import React, { useEffect, useState } from 'react';
import { 
  Search, Filter, Eye, ChevronDown, ChevronUp, Package, 
  Truck, CheckCircle, Clock, XCircle, AlertCircle, Calendar, CreditCard
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import { supabase } from '../../lib/supabaseClient';

// --- Interfaces ---
interface OrderItem {
  id: string;
  quantity: number;
  unit_price: number;
  products: {
    name: string;
    images: string[];
  };
}

interface Order {
  id: string;
  created_at: string;
  status: 'pending' | 'paid' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  total_amount: number;
  payment_method: string;
  customer_id: string;
  customers: {
    full_name: string;
    email: string;
    phone: string;
    cpf: string;
  };
  order_items: OrderItem[];
}

// --- Status Config ---
const STATUS_CONFIG = {
  pending: { label: 'Pendente', color: 'bg-yellow-100 text-yellow-800', icon: Clock },
  paid: { label: 'Pago', color: 'bg-blue-100 text-blue-800', icon: CreditCard },
  processing: { label: 'Em Separação', color: 'bg-indigo-100 text-indigo-800', icon: Package },
  shipped: { label: 'Enviado', color: 'bg-purple-100 text-purple-800', icon: Truck },
  delivered: { label: 'Entregue', color: 'bg-green-100 text-green-800', icon: CheckCircle },
  cancelled: { label: 'Cancelado', color: 'bg-red-100 text-red-800', icon: XCircle },
};

export const Orders: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          customers (full_name, email, phone, cpf),
          order_items (
            quantity, unit_price,
            products (name, images)
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setOrders(data as unknown as Order[]);
    } catch (error) {
      console.error(error);
      toast.error('Erro ao carregar pedidos.');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    const originalOrders = [...orders];
    
    // Otimistic Update
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus as any } : o));

    try {
      const { error } = await supabase
        .from('orders')
        .update({ status: newStatus })
        .eq('id', orderId);

      if (error) throw error;
      toast.success(`Status atualizado para ${STATUS_CONFIG[newStatus as keyof typeof STATUS_CONFIG].label}`);
    } catch (error) {
      setOrders(originalOrders); // Revert on error
      toast.error('Erro ao atualizar status.');
    }
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = 
      order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.customers?.full_name.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const formatMoney = (val: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  return (
    <div className="animate-fade-in pb-20">
      <Toaster position="top-right" />

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-serif text-brand-black">Pedidos</h1>
          <p className="text-sm text-gray-500">Gerencie e acompanhe as vendas da loja.</p>
        </div>
      </div>

      {/* Filtros */}
      <div className="bg-white p-4 rounded-sm border border-gray-100 flex flex-col md:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <input 
            type="text" 
            placeholder="Buscar por ID ou Cliente..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-sm text-sm focus:border-brand-black outline-none"
          />
          <Search className="absolute left-3 top-2.5 text-gray-400" size={16} />
        </div>
        <div className="relative w-full md:w-64">
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-sm text-sm focus:border-brand-black outline-none appearance-none bg-white"
          >
            <option value="all">Todos os Status</option>
            {Object.entries(STATUS_CONFIG).map(([key, config]) => (
              <option key={key} value={key}>{config.label}</option>
            ))}
          </select>
          <Filter className="absolute left-3 top-2.5 text-gray-400" size={16} />
        </div>
      </div>

      {/* Lista de Pedidos */}
      <div className="bg-white border border-gray-100 rounded-sm overflow-hidden shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-gray-500 font-medium border-b border-gray-100">
            <tr>
              <th className="px-6 py-4">Pedido</th>
              <th className="px-6 py-4">Cliente</th>
              <th className="px-6 py-4">Data</th>
              <th className="px-6 py-4">Total</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan={6} className="px-6 py-10 text-center text-gray-400">Carregando pedidos...</td></tr>
            ) : filteredOrders.length === 0 ? (
              <tr><td colSpan={6} className="px-6 py-10 text-center text-gray-400">Nenhum pedido encontrado.</td></tr>
            ) : filteredOrders.map(order => {
              const StatusIcon = STATUS_CONFIG[order.status]?.icon || AlertCircle;
              const isExpanded = expandedOrderId === order.id;

              return (
                <React.Fragment key={order.id}>
                  <tr className={`hover:bg-gray-50 transition-colors ${isExpanded ? 'bg-gray-50' : ''}`}>
                    <td className="px-6 py-4 font-mono text-gray-600">#{order.id.slice(0, 8)}</td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{order.customers?.full_name || 'Cliente Removido'}</div>
                      <div className="text-xs text-gray-500">{order.customers?.email}</div>
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      <div className="flex items-center gap-2">
                        <Calendar size={14} />
                        {new Date(order.created_at).toLocaleDateString('pt-BR')}
                      </div>
                      <div className="text-xs text-gray-400 pl-6">
                        {new Date(order.created_at).toLocaleTimeString('pt-BR', {hour: '2-digit', minute:'2-digit'})}
                      </div>
                    </td>
                    <td className="px-6 py-4 font-bold text-gray-900">{formatMoney(order.total_amount)}</td>
                    <td className="px-6 py-4">
                      <div className="relative group">
                        <select
                          value={order.status}
                          onChange={(e) => handleStatusChange(order.id, e.target.value)}
                          className={`
                            appearance-none pl-8 pr-8 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider cursor-pointer outline-none border-none
                            ${STATUS_CONFIG[order.status]?.color || 'bg-gray-100 text-gray-800'}
                          `}
                        >
                          {Object.entries(STATUS_CONFIG).map(([key, config]) => (
                            <option key={key} value={key}>{config.label}</option>
                          ))}
                        </select>
                        <StatusIcon size={14} className="absolute left-2.5 top-2 pointer-events-none opacity-50" />
                        <ChevronDown size={14} className="absolute right-2.5 top-2 pointer-events-none opacity-50" />
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => setExpandedOrderId(isExpanded ? null : order.id)}
                        className="p-2 text-gray-400 hover:text-brand-black transition-colors"
                        title="Ver Detalhes"
                      >
                        {isExpanded ? <ChevronUp size={20} /> : <Eye size={20} />}
                      </button>
                    </td>
                  </tr>
                  
                  {/* Detalhes Expandidos */}
                  {isExpanded && (
                    <tr className="bg-gray-50/50">
                      <td colSpan={6} className="px-6 py-6 border-b border-gray-100 shadow-inner">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          
                          {/* Itens do Pedido */}
                          <div>
                            <h4 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-4 flex items-center gap-2">
                              <Package size={14} /> Itens Comprados
                            </h4>
                            <div className="space-y-3">
                              {order.order_items?.map((item, idx) => (
                                <div key={idx} className="flex gap-4 bg-white p-3 rounded-sm border border-gray-100">
                                  <div className="w-12 h-12 bg-gray-100 rounded-sm overflow-hidden">
                                    <img 
                                      src={item.products?.images?.[0] || 'https://via.placeholder.com/50'} 
                                      alt="" 
                                      className="w-full h-full object-cover"
                                    />
                                  </div>
                                  <div className="flex-1">
                                    <p className="text-sm font-medium text-gray-900">{item.products?.name}</p>
                                    <p className="text-xs text-gray-500">
                                      {item.quantity}x {formatMoney(item.unit_price)}
                                    </p>
                                  </div>
                                  <div className="text-sm font-bold text-gray-900">
                                    {formatMoney(item.quantity * item.unit_price)}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Info de Entrega e Cliente */}
                          <div className="space-y-6">
                            <div>
                              <h4 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">Dados do Cliente</h4>
                              <div className="bg-white p-4 rounded-sm border border-gray-100 text-sm space-y-1 text-gray-600">
                                <p><strong className="text-gray-900">Nome:</strong> {order.customers?.full_name}</p>
                                <p><strong className="text-gray-900">CPF:</strong> {order.customers?.cpf || '-'}</p>
                                <p><strong className="text-gray-900">Tel:</strong> {order.customers?.phone}</p>
                              </div>
                            </div>
                            
                            <div>
                              <h4 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">Resumo Financeiro</h4>
                              <div className="bg-white p-4 rounded-sm border border-gray-100 text-sm space-y-2">
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Subtotal</span>
                                  <span className="font-medium">{formatMoney(order.total_amount)}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Frete</span>
                                  <span className="text-green-600 font-medium">Grátis</span>
                                </div>
                                <div className="border-t border-gray-100 pt-2 flex justify-between text-base font-bold text-brand-black">
                                  <span>Total</span>
                                  <span>{formatMoney(order.total_amount)}</span>
                                </div>
                              </div>
                            </div>
                          </div>

                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};