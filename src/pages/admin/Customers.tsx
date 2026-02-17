import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { 
  Search, Plus, Filter, User, MapPin, Phone, Mail, 
  DollarSign, FileText, Download, CheckCircle, AlertCircle, 
  Clock, ChevronLeft, Loader2, X, CreditCard, Calendar
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import { supabase } from '../../lib/supabaseClient';

// --- Types & Schemas ---

// Schema do Cliente
const customerSchema = z.object({
  full_name: z.string().min(3, 'Nome completo é obrigatório'),
  cpf: z.string().min(11, 'CPF inválido'), // Validação simplificada
  rg: z.string().optional(),
  birth_date: z.string().optional(),
  email: z.string().email('E-mail inválido').optional().or(z.literal('')),
  phone: z.string().min(10, 'Telefone inválido'),
  whatsapp: z.string().optional(),
  address_zip: z.string().min(8, 'CEP inválido'),
  address_street: z.string().min(1, 'Rua obrigatória'),
  address_number: z.string().min(1, 'Número obrigatório'),
  address_comp: z.string().optional(),
  address_district: z.string().min(1, 'Bairro obrigatório'),
  address_city: z.string().min(1, 'Cidade obrigatória'),
  address_state: z.string().length(2, 'Estado (UF) inválido'),
});

// Schema do Pagamento
const paymentSchema = z.object({
  amount: z.coerce.number().min(0.01, 'Valor deve ser positivo'),
  payment_date: z.string().min(1, 'Data é obrigatória'),
  payment_method: z.string().min(1, 'Método obrigatório'),
  notes: z.string().optional(),
});

type CustomerFormData = z.infer<typeof customerSchema>;
type PaymentFormData = z.infer<typeof paymentSchema>;

interface FinancialSummary {
  customer_id: string;
  full_name: string;
  cpf: string;
  phone: string;
  email: string;
  total_orders: number;
  total_purchased: number;
  total_paid: number;
  balance_due: number;
}

// --- Utils: Máscaras ---
const maskCPF = (v: string) => v.replace(/\D/g, '').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})/, '$1-$2').replace(/(-\d{2})\d+?$/, '$1');
const maskPhone = (v: string) => v.replace(/\D/g, '').replace(/(\d{2})(\d)/, '($1) $2').replace(/(\d{5})(\d)/, '$1-$2').replace(/(-\d{4})\d+?$/, '$1');
const maskCEP = (v: string) => v.replace(/\D/g, '').replace(/(\d{5})(\d)/, '$1-$2').replace(/(-\d{3})\d+?$/, '$1');
const formatMoney = (v: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v);

export const Customers: React.FC = () => {
  // --- Estados ---
  const [view, setView] = useState<'list' | 'form' | 'profile'>('list');
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Dados
  const [customersList, setCustomersList] = useState<FinancialSummary[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<any | null>(null);
  const [customerOrders, setCustomerOrders] = useState<any[]>([]);
  const [customerPayments, setCustomerPayments] = useState<any[]>([]);

  // Modal Pagamento
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);

  // Forms Hooks
  const { 
    register: registerCustomer, 
    handleSubmit: handleSubmitCustomer, 
    setValue: setCustomerValue, 
    reset: resetCustomerForm,
    watch: watchCustomer,
    formState: { errors: errorsCustomer } 
  } = useForm<CustomerFormData>({ resolver: zodResolver(customerSchema) });

  const { 
    register: registerPayment, 
    handleSubmit: handleSubmitPayment, 
    reset: resetPaymentForm,
    formState: { errors: errorsPayment } 
  } = useForm<PaymentFormData>({ 
    resolver: zodResolver(paymentSchema),
    defaultValues: { payment_date: new Date().toISOString().split('T')[0] }
  });

  // --- Efeitos ---
  useEffect(() => {
    fetchCustomersList();
  }, []);

  // Busca lista com resumo financeiro
  const fetchCustomersList = async () => {
    setLoading(true);
    try {
      // Usa a View criada no SQL para performance
      const { data, error } = await supabase
        .from('customer_financial_summary')
        .select('*')
        .order('full_name');
      
      if (error) throw error;
      setCustomersList(data || []);
    } catch (error) {
      console.error(error);
      toast.error('Erro ao carregar clientes.');
    } finally {
      setLoading(false);
    }
  };

  // Busca detalhes completos para o perfil
  const fetchCustomerProfile = async (id: string) => {
    setLoading(true);
    try {
      // 1. Dados Pessoais
      const { data: customer, error: errCust } = await supabase
        .from('customers')
        .select('*')
        .eq('id', id)
        .single();
      if (errCust) throw errCust;

      // 2. Histórico de Pedidos
      const { data: orders, error: errOrd } = await supabase
        .from('orders')
        .select('*')
        .eq('customer_id', id)
        .order('created_at', { ascending: false });
      if (errOrd) throw errOrd;

      // 3. Histórico de Pagamentos (Complex query via orders link)
      // Como payments é ligado a orders, precisamos buscar pagamentos onde o order.customer_id é X
      // Supabase join syntax: payments!inner(orders!inner(customer_id))
      // Simplificação: buscar pagamentos dos orders encontrados
      const orderIds = orders?.map(o => o.id) || [];
      let payments: any[] = [];
      
      if (orderIds.length > 0) {
        const { data: payData } = await supabase
          .from('payments')
          .select('*')
          .in('order_id', orderIds)
          .order('payment_date', { ascending: false });
        payments = payData || [];
      }

      setSelectedCustomer(customer);
      setCustomerOrders(orders || []);
      setCustomerPayments(payments);
      setView('profile');

    } catch (error) {
      console.error(error);
      toast.error('Erro ao carregar perfil.');
    } finally {
      setLoading(false);
    }
  };

  // --- Ações: ViaCEP ---
  const handleViaCEP = async (cep: string) => {
    const cleanCep = cep.replace(/\D/g, '');
    if (cleanCep.length !== 8) return;

    try {
      const res = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`);
      const data = await res.json();
      if (!data.erro) {
        setCustomerValue('address_street', data.logradouro);
        setCustomerValue('address_district', data.bairro);
        setCustomerValue('address_city', data.localidade);
        setCustomerValue('address_state', data.uf);
        toast.success('Endereço encontrado!');
      } else {
        toast.error('CEP não encontrado.');
      }
    } catch (error) {
      toast.error('Erro ao buscar CEP.');
    }
  };

  // --- Ações: Salvar Cliente ---
  const onSubmitCustomer = async (data: CustomerFormData) => {
    setActionLoading(true);
    try {
      if (selectedCustomer?.id) {
        // Update
        const { error } = await supabase
          .from('customers')
          .update(data)
          .eq('id', selectedCustomer.id);
        if (error) throw error;
        toast.success('Cliente atualizado!');
        fetchCustomerProfile(selectedCustomer.id); // Recarrega perfil
      } else {
        // Create
        const { error } = await supabase
          .from('customers')
          .insert([data]);
        if (error) throw error;
        toast.success('Cliente cadastrado!');
        fetchCustomersList();
        setView('list');
      }
    } catch (error) {
      toast.error('Erro ao salvar cliente.');
    } finally {
      setActionLoading(false);
    }
  };

  // --- Ações: Registrar Pagamento ---
  const onSubmitPayment = async (data: PaymentFormData) => {
    if (!selectedCustomer) return;
    
    // Para simplificar, vamos atribuir o pagamento ao pedido mais antigo "pendente" ou criar um crédito
    // Lógica simples: Pega o primeiro pedido não pago desse cliente.
    // Em um sistema real, você selecionaria qual pedido está pagando.
    // Aqui vamos pegar o último pedido feito para vincular.
    
    const lastOrder = customerOrders[0];
    if (!lastOrder) {
      toast.error('Cliente não possui pedidos para vincular pagamento.');
      return;
    }

    setActionLoading(true);
    try {
      const { error } = await supabase.from('payments').insert([{
        order_id: lastOrder.id,
        amount: data.amount,
        payment_date: data.payment_date,
        payment_method: data.payment_method,
        notes: data.notes
      }]);

      if (error) throw error;
      
      toast.success('Pagamento registrado!');
      setIsPaymentModalOpen(false);
      resetPaymentForm();
      fetchCustomerProfile(selectedCustomer.id); // Atualiza saldo
      fetchCustomersList(); // Atualiza lista geral em background
    } catch (error) {
      console.error(error);
      toast.error('Erro ao registrar pagamento.');
    } finally {
      setActionLoading(false);
    }
  };

  // --- Ações: Exportar CSV ---
  const handleExportCSV = () => {
    const headers = ['Nome', 'CPF', 'Telefone', 'Total Comprado', 'Total Pago', 'Saldo Devedor'];
    const rows = customersList.map(c => [
      c.full_name,
      c.cpf || '',
      c.phone || '',
      c.total_purchased.toFixed(2),
      c.total_paid.toFixed(2),
      c.balance_due.toFixed(2)
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `clientes_exclusiva_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // --- Filtros ---
  const filteredList = customersList.filter(c => 
    c.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.cpf?.includes(searchTerm)
  );

  // --- Render Functions ---

  const renderStatusBadge = (balance: number, paid: number) => {
    if (balance <= 0.01) { // Margem de erro float
      return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800"><CheckCircle size={12} className="mr-1"/> Pago</span>;
    } else if (paid > 0) {
      return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800"><Clock size={12} className="mr-1"/> Parcial</span>;
    } else {
      return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800"><AlertCircle size={12} className="mr-1"/> Em Débito</span>;
    }
  };

  // ---------------- VIEW: LISTA ----------------
  if (view === 'list') return (
    <div className="animate-fade-in space-y-6">
      <Toaster position="top-right" />
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-serif text-brand-black">Gerenciamento de Clientes</h1>
          <p className="text-sm text-gray-500">Controle financeiro e cadastro.</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={handleExportCSV}
            className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-sm text-xs font-bold uppercase tracking-wide hover:bg-gray-50 flex items-center gap-2"
          >
            <Download size={16} /> Exportar
          </button>
          <button 
            onClick={() => {
              setSelectedCustomer(null);
              resetCustomerForm();
              setView('form');
            }}
            className="bg-brand-black text-white px-4 py-2 rounded-sm text-xs font-bold uppercase tracking-wide hover:bg-brand-gold transition-colors flex items-center gap-2"
          >
            <Plus size={16} /> Novo Cliente
          </button>
        </div>
      </div>

      <div className="bg-white p-4 rounded-sm border border-gray-100">
        <div className="relative">
          <input 
            type="text" 
            placeholder="Buscar por nome ou CPF..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-sm text-sm focus:border-brand-black outline-none"
          />
          <Search className="absolute left-3 top-3.5 text-gray-400" size={16} />
        </div>
      </div>

      <div className="bg-white border border-gray-100 rounded-sm overflow-hidden shadow-sm overflow-x-auto">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead className="bg-gray-50 text-gray-500 font-medium border-b border-gray-100">
            <tr>
              <th className="px-6 py-4">Nome</th>
              <th className="px-6 py-4">Contato</th>
              <th className="px-6 py-4">Total Comprado</th>
              <th className="px-6 py-4">Total Pago</th>
              <th className="px-6 py-4">Saldo Devedor</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan={7} className="px-6 py-10 text-center"><Loader2 className="animate-spin mx-auto"/></td></tr>
            ) : filteredList.map(c => (
              <tr 
                key={c.customer_id} 
                onClick={() => fetchCustomerProfile(c.customer_id)}
                className="hover:bg-gray-50 cursor-pointer transition-colors"
              >
                <td className="px-6 py-4 font-medium text-gray-900">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-brand-light text-brand-gold flex items-center justify-center font-serif font-bold text-xs">
                      {c.full_name.charAt(0)}
                    </div>
                    <div>
                      <div>{c.full_name}</div>
                      <div className="text-xs text-gray-400">{c.cpf}</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-gray-600">
                  <div>{c.phone}</div>
                  <div className="text-xs text-gray-400">{c.email}</div>
                </td>
                <td className="px-6 py-4 font-medium">{formatMoney(c.total_purchased)}</td>
                <td className="px-6 py-4 text-green-600">{formatMoney(c.total_paid)}</td>
                <td className="px-6 py-4 font-bold text-red-600">{formatMoney(c.balance_due)}</td>
                <td className="px-6 py-4">{renderStatusBadge(c.balance_due, c.total_paid)}</td>
                <td className="px-6 py-4 text-gray-400"><ChevronLeft className="rotate-180" size={16} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  // ---------------- VIEW: PERFIL ----------------
  if (view === 'profile' && selectedCustomer) {
    // Cálculo financeiro local (baseado no que veio da query detalhada se necessário, ou recalcula)
    const totalBought = customerOrders.reduce((acc, o) => acc + Number(o.total_amount), 0);
    const totalPaid = customerPayments.reduce((acc, p) => acc + Number(p.amount), 0);
    const balance = totalBought - totalPaid;

    return (
      <div className="animate-fade-in pb-20">
        <Toaster position="top-right" />
        
        {/* Header Voltar */}
        <button 
          onClick={() => { setView('list'); fetchCustomersList(); }}
          className="flex items-center gap-2 text-gray-500 hover:text-brand-black mb-6 text-sm font-medium"
        >
          <ChevronLeft size={16} /> Voltar para lista
        </button>

        {/* Cabeçalho Perfil */}
        <div className="bg-white p-8 rounded-sm shadow-sm border border-gray-100 mb-8 relative">
           <button 
              onClick={() => {
                resetCustomerForm(selectedCustomer);
                setView('form');
              }}
              className="absolute top-8 right-8 text-blue-600 hover:text-blue-800 text-xs font-bold uppercase tracking-widest"
            >
              Editar Dados
            </button>

          <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
            <div className="w-20 h-20 bg-brand-black text-brand-gold rounded-full flex items-center justify-center text-3xl font-serif">
              {selectedCustomer.full_name.charAt(0)}
            </div>
            <div className="text-center md:text-left">
              <h1 className="text-2xl font-serif text-brand-black mb-2">{selectedCustomer.full_name}</h1>
              <div className="flex flex-wrap justify-center md:justify-start gap-4 text-sm text-gray-500">
                <span className="flex items-center gap-1"><User size={14}/> {selectedCustomer.cpf || 'Sem CPF'}</span>
                <span className="flex items-center gap-1"><Phone size={14}/> {selectedCustomer.phone}</span>
                <span className="flex items-center gap-1"><MapPin size={14}/> {selectedCustomer.address_city}/{selectedCustomer.address_state}</span>
              </div>
            </div>
          </div>

          {/* Cards Resumo Financeiro */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8 pt-8 border-t border-gray-100">
            <div className="bg-gray-50 p-4 rounded-sm">
              <p className="text-xs uppercase tracking-widest text-gray-500 mb-1">Total Comprado</p>
              <p className="text-xl font-bold text-gray-900">{formatMoney(totalBought)}</p>
            </div>
            <div className="bg-green-50 p-4 rounded-sm">
              <p className="text-xs uppercase tracking-widest text-green-700 mb-1">Total Pago</p>
              <p className="text-xl font-bold text-green-700">{formatMoney(totalPaid)}</p>
            </div>
            <div className={`p-4 rounded-sm ${balance > 0.01 ? 'bg-red-50' : 'bg-gray-50'}`}>
              <p className={`text-xs uppercase tracking-widest mb-1 ${balance > 0.01 ? 'text-red-700' : 'text-gray-500'}`}>Saldo Devedor</p>
              <div className="flex justify-between items-center">
                <p className={`text-xl font-bold ${balance > 0.01 ? 'text-red-700' : 'text-gray-900'}`}>{formatMoney(balance)}</p>
                {balance > 0.01 && (
                  <button 
                    onClick={() => setIsPaymentModalOpen(true)}
                    className="bg-red-600 text-white px-3 py-1 rounded text-xs font-bold uppercase tracking-wide hover:bg-red-700"
                  >
                    Pagar
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Histórico de Pedidos */}
          <div className="bg-white rounded-sm shadow-sm border border-gray-100">
             <div className="p-6 border-b border-gray-100">
                <h3 className="font-serif text-lg text-gray-800 flex items-center gap-2">
                  <FileText size={18} /> Histórico de Pedidos
                </h3>
             </div>
             <div className="p-6">
                {customerOrders.length === 0 ? (
                  <p className="text-gray-400 text-sm">Nenhum pedido realizado.</p>
                ) : (
                  <ul className="space-y-4">
                    {customerOrders.map(order => (
                      <li key={order.id} className="flex justify-between items-center border-b border-gray-50 pb-2 last:border-0">
                        <div>
                          <p className="font-medium text-sm text-gray-900">Pedido #{order.id.slice(0,6)}</p>
                          <p className="text-xs text-gray-500">{new Date(order.created_at).toLocaleDateString('pt-BR')}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium text-sm">{formatMoney(order.total_amount)}</p>
                          <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${order.status === 'paid' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                            {order.status}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
             </div>
          </div>

          {/* Histórico de Pagamentos */}
          <div className="bg-white rounded-sm shadow-sm border border-gray-100">
             <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                <h3 className="font-serif text-lg text-gray-800 flex items-center gap-2">
                  <CreditCard size={18} /> Pagamentos
                </h3>
                <button 
                  onClick={() => setIsPaymentModalOpen(true)}
                  className="text-blue-600 hover:text-blue-800 text-xs font-bold uppercase"
                >
                  + Registrar Novo
                </button>
             </div>
             <div className="p-6">
                {customerPayments.length === 0 ? (
                  <p className="text-gray-400 text-sm">Nenhum pagamento registrado.</p>
                ) : (
                  <ul className="space-y-4">
                    {customerPayments.map(pay => (
                      <li key={pay.id} className="flex justify-between items-center border-b border-gray-50 pb-2 last:border-0">
                         <div>
                          <p className="font-medium text-sm text-green-700 flex items-center gap-2">
                            <CheckCircle size={12} /> Pagamento Recebido
                          </p>
                          <p className="text-xs text-gray-500">
                            {new Date(pay.payment_date).toLocaleDateString('pt-BR')} • {pay.payment_method}
                          </p>
                          {pay.notes && <p className="text-xs text-gray-400 italic">"{pay.notes}"</p>}
                        </div>
                        <p className="font-bold text-sm text-gray-900">{formatMoney(pay.amount)}</p>
                      </li>
                    ))}
                  </ul>
                )}
             </div>
          </div>

        </div>

        {/* Modal Registrar Pagamento */}
        {isPaymentModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-sm w-full max-w-md shadow-2xl animate-fade-in">
              <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                <h3 className="font-serif text-lg">Registrar Pagamento</h3>
                <button onClick={() => setIsPaymentModalOpen(false)}><X size={20} className="text-gray-400"/></button>
              </div>
              <form onSubmit={handleSubmitPayment(onSubmitPayment)} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs uppercase font-bold text-gray-500 mb-1">Valor (R$)</label>
                  <input 
                    type="number" 
                    step="0.01"
                    {...registerPayment('amount')}
                    className="w-full bg-gray-50 border border-gray-200 p-3 text-lg font-bold text-green-700 outline-none"
                    placeholder="0,00"
                  />
                  {errorsPayment.amount && <span className="text-red-500 text-xs">{errorsPayment.amount.message}</span>}
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs uppercase font-bold text-gray-500 mb-1">Data</label>
                    <input 
                      type="date" 
                      {...registerPayment('payment_date')}
                      className="w-full bg-gray-50 border border-gray-200 p-3 text-sm outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase font-bold text-gray-500 mb-1">Método</label>
                    <select 
                      {...registerPayment('payment_method')}
                      className="w-full bg-gray-50 border border-gray-200 p-3 text-sm outline-none"
                    >
                      <option value="Pix">Pix</option>
                      <option value="Dinheiro">Dinheiro</option>
                      <option value="Cartão Crédito">Cartão Crédito</option>
                      <option value="Cartão Débito">Cartão Débito</option>
                    </select>
                  </div>
                </div>

                <div>
                   <label className="block text-xs uppercase font-bold text-gray-500 mb-1">Observação</label>
                   <input 
                      type="text"
                      {...registerPayment('notes')}
                      placeholder="Ex: Entrada pedido #123"
                      className="w-full bg-gray-50 border border-gray-200 p-3 text-sm outline-none"
                    />
                </div>

                <div className="pt-4 flex gap-3">
                  <button type="button" onClick={() => setIsPaymentModalOpen(false)} className="flex-1 py-3 border border-gray-200 text-gray-600 text-xs font-bold uppercase tracking-widest">Cancelar</button>
                  <button type="submit" disabled={actionLoading} className="flex-1 py-3 bg-brand-black text-white text-xs font-bold uppercase tracking-widest hover:bg-green-600 transition-colors">
                    {actionLoading ? 'Salvando...' : 'Confirmar'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ---------------- VIEW: FORM (NOVO/EDITAR) ----------------
  if (view === 'form') return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      <Toaster position="top-right" />
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-serif text-brand-black">
          {selectedCustomer ? 'Editar Cliente' : 'Novo Cliente'}
        </h1>
        <button onClick={() => setView('list')} className="text-sm underline text-gray-500">Cancelar</button>
      </div>

      <form onSubmit={handleSubmitCustomer(onSubmitCustomer)} className="bg-white p-8 rounded-sm shadow-sm border border-gray-100">
        
        {/* Dados Pessoais */}
        <h3 className="text-sm font-bold uppercase tracking-widest text-brand-gold mb-6 pb-2 border-b border-gray-100">Dados Pessoais</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="md:col-span-2">
            <label className="label-input">Nome Completo</label>
            <input {...registerCustomer('full_name')} className="input-field" placeholder="Ex: Maria Silva" />
            {errorsCustomer.full_name && <span className="error-msg">{errorsCustomer.full_name.message}</span>}
          </div>
          
          <div>
            <label className="label-input">CPF</label>
            <input 
              {...registerCustomer('cpf')} 
              className="input-field" 
              placeholder="000.000.000-00"
              onChange={(e) => setCustomerValue('cpf', maskCPF(e.target.value))}
            />
            {errorsCustomer.cpf && <span className="error-msg">{errorsCustomer.cpf.message}</span>}
          </div>

          <div>
             <label className="label-input">RG (Opcional)</label>
             <input {...registerCustomer('rg')} className="input-field" />
          </div>

          <div>
             <label className="label-input">Data Nascimento</label>
             <input type="date" {...registerCustomer('birth_date')} className="input-field" />
          </div>

          <div>
            <label className="label-input">Celular/WhatsApp</label>
            <input 
              {...registerCustomer('phone')} 
              className="input-field" 
              placeholder="(00) 00000-0000"
              onChange={(e) => setCustomerValue('phone', maskPhone(e.target.value))}
            />
            {errorsCustomer.phone && <span className="error-msg">{errorsCustomer.phone.message}</span>}
          </div>

           <div className="md:col-span-2">
            <label className="label-input">E-mail</label>
            <input type="email" {...registerCustomer('email')} className="input-field" placeholder="cliente@email.com" />
          </div>
        </div>

        {/* Endereço */}
        <h3 className="text-sm font-bold uppercase tracking-widest text-brand-gold mb-6 pb-2 border-b border-gray-100">Endereço</h3>
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4 mb-6">
           <div className="md:col-span-2">
              <label className="label-input">CEP</label>
              <div className="relative">
                <input 
                  {...registerCustomer('address_zip')} 
                  className="input-field pr-10" 
                  placeholder="00000-000"
                  onChange={(e) => setCustomerValue('address_zip', maskCEP(e.target.value))}
                  onBlur={(e) => handleViaCEP(e.target.value)}
                />
                <Search size={16} className="absolute right-3 top-3 text-gray-400" />
              </div>
              {errorsCustomer.address_zip && <span className="error-msg">{errorsCustomer.address_zip.message}</span>}
           </div>
           
           <div className="md:col-span-4">
              <label className="label-input">Rua</label>
              <input {...registerCustomer('address_street')} className="input-field bg-gray-50" readOnly />
           </div>

           <div className="md:col-span-2">
              <label className="label-input">Número</label>
              <input {...registerCustomer('address_number')} className="input-field" />
              {errorsCustomer.address_number && <span className="error-msg">{errorsCustomer.address_number.message}</span>}
           </div>

           <div className="md:col-span-2">
              <label className="label-input">Complemento</label>
              <input {...registerCustomer('address_comp')} className="input-field" />
           </div>

           <div className="md:col-span-2">
              <label className="label-input">Bairro</label>
              <input {...registerCustomer('address_district')} className="input-field bg-gray-50" readOnly />
           </div>

           <div className="md:col-span-4">
              <label className="label-input">Cidade</label>
              <input {...registerCustomer('address_city')} className="input-field bg-gray-50" readOnly />
           </div>

           <div className="md:col-span-2">
              <label className="label-input">Estado</label>
              <input {...registerCustomer('address_state')} className="input-field bg-gray-50" readOnly />
           </div>
        </div>

        <button 
          type="submit" 
          disabled={actionLoading}
          className="w-full bg-brand-black text-white py-4 text-xs font-bold uppercase tracking-widest hover:bg-brand-gold transition-colors flex justify-center gap-2"
        >
          {actionLoading ? <Loader2 className="animate-spin"/> : <CheckCircle size={16} />}
          {selectedCustomer ? 'Atualizar Dados' : 'Cadastrar Cliente'}
        </button>

      </form>
    </div>
  );

  return null;
};

// Styles Helpers
const styleEl = document.createElement('style');
styleEl.innerHTML = `
  .label-input { display: block; font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: #6B7280; margin-bottom: 0.5rem; }
  .input-field { width: 100%; background-color: #F9FAFB; border: 1px solid #E5E7EB; padding: 0.75rem; font-size: 0.875rem; outline: none; transition: border-color 0.2s; }
  .input-field:focus { border-color: #C5A059; background-color: #FFF; }
  .error-msg { font-size: 0.75rem; color: #EF4444; margin-top: 0.25rem; display: block; }
`;
document.head.appendChild(styleEl);