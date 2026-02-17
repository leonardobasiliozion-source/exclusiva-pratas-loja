import React, { useEffect, useState } from 'react';
import { 
  Package, Users, ShoppingBag, DollarSign, 
  TrendingUp, AlertTriangle, ArrowRight 
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';
import { supabase } from '../../lib/supabaseClient';

export const Dashboard: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState({
    activeProducts: 0,
    totalCustomers: 0,
    monthlyOrders: 0,
    monthlyRevenue: 0,
  });
  const [criticalStock, setCriticalStock] = useState<any[]>([]);
  const [latestOrders, setLatestOrders] = useState<any[]>([]);
  const [chartData, setChartData] = useState<any[]>([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const today = new Date();
      const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1).toISOString();
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(today.getDate() - 7);

      // 1. Métricas
      const { count: productsCount } = await supabase
        .from('products')
        .select('*', { count: 'exact', head: true })
        .eq('is_active', true);

      const { count: customersCount } = await supabase
        .from('customers')
        .select('*', { count: 'exact', head: true });

      const { data: monthOrders } = await supabase
        .from('orders')
        .select('total_amount')
        .gte('created_at', firstDayOfMonth);
      
      const revenue = monthOrders?.reduce((acc, curr) => acc + (Number(curr.total_amount) || 0), 0) || 0;

      setMetrics({
        activeProducts: productsCount || 0,
        totalCustomers: customersCount || 0,
        monthlyOrders: monthOrders?.length || 0,
        monthlyRevenue: revenue,
      });

      // 2. Estoque Crítico
      const { data: stockData } = await supabase
        .from('products')
        .select('id, name, stock_quantity, images')
        .lt('stock_quantity', 5)
        .eq('is_active', true)
        .limit(5);
      
      setCriticalStock(stockData || []);

      // 3. Últimos Pedidos
      const { data: ordersData } = await supabase
        .from('orders')
        .select(`
          id, total_amount, status, created_at,
          customers (full_name)
        `)
        .order('created_at', { ascending: false })
        .limit(5);

      setLatestOrders(ordersData || []);

      // 4. Dados do Gráfico (Últimos 7 dias) - Mock Simulado baseado no dia atual para evitar erro se banco vazio
      // Em produção real, faríamos group by date no backend ou processaríamos aqui.
      // Aqui vou processar o que vier de orders dos ultimos 7 dias.
      const { data: weekOrders } = await supabase
        .from('orders')
        .select('created_at, total_amount')
        .gte('created_at', sevenDaysAgo.toISOString());

      // Agrupamento manual
      const chartMap = new Map();
      // Inicializa os ultimos 7 dias com 0
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const key = d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
        chartMap.set(key, 0);
      }

      weekOrders?.forEach(order => {
        const dateKey = new Date(order.created_at).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
        if (chartMap.has(dateKey)) {
          chartMap.set(dateKey, chartMap.get(dateKey) + Number(order.total_amount));
        }
      });

      const formattedChartData = Array.from(chartMap, ([name, total]) => ({ name, total }));
      setChartData(formattedChartData);

    } catch (error) {
      console.error('Erro ao carregar dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatMoney = (val: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  if (loading) {
    return <div className="p-10 text-center text-gray-400">Carregando indicadores...</div>;
  }

  return (
    <div className="space-y-8 animate-fade-in">
      
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-serif text-brand-black font-bold">Visão Geral</h2>
          <p className="text-gray-500 text-sm">Resumo da performance da loja este mês.</p>
        </div>
        <button className="bg-brand-black text-white px-4 py-2 text-xs uppercase tracking-widest hover:bg-brand-gold transition-colors rounded-sm">
          Baixar Relatório
        </button>
      </div>

      {/* 1. Cards de Métricas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Receita Mensal', value: formatMoney(metrics.monthlyRevenue), icon: DollarSign, color: 'text-green-600', bg: 'bg-green-50' },
          { label: 'Pedidos no Mês', value: metrics.monthlyOrders, icon: ShoppingBag, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Clientes Ativos', value: metrics.totalCustomers, icon: Users, color: 'text-purple-600', bg: 'bg-purple-50' },
          { label: 'Produtos Loja', value: metrics.activeProducts, icon: Package, color: 'text-brand-gold', bg: 'bg-yellow-50/50' },
        ].map((card, idx) => (
          <div key={idx} className="bg-white p-6 rounded-sm shadow-sm border border-gray-100 flex items-start justify-between">
            <div>
              <p className="text-gray-500 text-xs uppercase tracking-widest font-bold mb-1">{card.label}</p>
              <h3 className="text-2xl font-bold text-gray-800">{card.value}</h3>
            </div>
            <div className={`p-3 rounded-full ${card.bg} ${card.color}`}>
              <card.icon size={20} />
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* 2. Gráfico de Vendas */}
        <div className="lg:col-span-2 bg-white p-6 rounded-sm shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-serif text-lg text-gray-800">Vendas (7 dias)</h3>
            <TrendingUp size={18} className="text-green-500" />
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#9CA3AF', fontSize: 12}} 
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#9CA3AF', fontSize: 12}}
                  tickFormatter={(value) => `R$${value}`}
                />
                <Tooltip 
                  cursor={{fill: '#F9FAFB'}}
                  contentStyle={{border: 'none', borderRadius: '4px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                />
                <Bar 
                  dataKey="total" 
                  fill="#C5A059" 
                  radius={[4, 4, 0, 0]} 
                  barSize={40}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 3. Estoque Crítico */}
        <div className="bg-white p-6 rounded-sm shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 mb-6 text-red-600">
            <AlertTriangle size={20} />
            <h3 className="font-serif text-lg text-gray-800">Estoque Baixo</h3>
          </div>
          <div className="space-y-4">
            {criticalStock.length === 0 ? (
              <p className="text-sm text-gray-400">Nenhum produto em nível crítico.</p>
            ) : (
              criticalStock.map((item) => (
                <div key={item.id} className="flex items-center gap-3 border-b border-gray-50 pb-3 last:border-0 last:pb-0">
                  <img 
                    src={item.images?.[0] || 'https://via.placeholder.com/40'} 
                    alt="" 
                    className="w-10 h-10 rounded bg-gray-100 object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">{item.name}</p>
                    <p className="text-xs text-gray-500">Restam: <span className="font-bold text-red-600">{item.stock_quantity}</span></p>
                  </div>
                  <button className="text-xs text-blue-600 hover:underline">Repor</button>
                </div>
              ))
            )}
          </div>
          {criticalStock.length > 0 && (
            <button className="w-full mt-6 text-xs text-center text-gray-500 hover:text-brand-black flex items-center justify-center gap-1">
              Ver inventário completo <ArrowRight size={12} />
            </button>
          )}
        </div>
      </div>

      {/* 4. Tabela de Últimos Pedidos */}
      <div className="bg-white rounded-sm shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <h3 className="font-serif text-lg text-gray-800">Últimos Pedidos</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500 uppercase tracking-wider text-xs">
              <tr>
                <th className="px-6 py-4 font-semibold">Pedido ID</th>
                <th className="px-6 py-4 font-semibold">Cliente</th>
                <th className="px-6 py-4 font-semibold">Data</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold text-right">Valor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {latestOrders.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-400">
                    Nenhum pedido registrado recentemente.
                  </td>
                </tr>
              ) : (
                latestOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 font-mono text-gray-500 text-xs">
                      #{order.id.slice(0, 8)}
                    </td>
                    <td className="px-6 py-4 font-medium text-gray-900">
                      {order.customers?.full_name || 'Cliente Não Identificado'}
                    </td>
                    <td className="px-6 py-4 text-gray-500">
                      {new Date(order.created_at).toLocaleDateString('pt-BR')}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`
                        px-2 py-1 rounded-full text-[10px] uppercase font-bold tracking-wider
                        ${order.status === 'paid' ? 'bg-green-100 text-green-700' : 
                          order.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 
                          'bg-gray-100 text-gray-600'}
                      `}>
                        {order.status === 'pending' ? 'Pendente' : 
                         order.status === 'paid' ? 'Pago' : order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right font-medium text-gray-900">
                      {formatMoney(order.total_amount)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};