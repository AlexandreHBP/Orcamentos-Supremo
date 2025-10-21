import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '@iconify/react';
import { budgetsApi, clientsApi, clothingItemsApi } from '../services/api';

interface Stats {
  total: number;
  draft: number;
  sent: number;
  approved: number;
  rejected: number;
  expired: number;
  totalValue: number;
  approvedValue: number;
}

export function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentBudgets, setRecentBudgets] = useState<any[]>([]);
  const [clientsCount, setClientsCount] = useState(0);
  const [clothingItemsCount, setClothingItemsCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [budgetStats, budgets, clients, clothingItems] = await Promise.all([
        budgetsApi.getStatistics(),
        budgetsApi.getAll(),
        clientsApi.getAll(true),
        clothingItemsApi.getAll(true),
      ]);

      setStats(budgetStats);
      setRecentBudgets(budgets.slice(0, 5));
      setClientsCount(clients.length);
      setClothingItemsCount(clothingItems.length);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const getStatusColor = (status: string) => {
    const colors = {
      draft: 'bg-gray-100 text-gray-800',
      sent: 'bg-primary-100 text-primary-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
      expired: 'bg-yellow-100 text-yellow-800',
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getStatusLabel = (status: string) => {
    const labels = {
      draft: 'Rascunho',
      sent: 'Enviado',
      approved: 'Aprovado',
      rejected: 'Rejeitado',
      expired: 'Expirado',
    };
    return labels[status as keyof typeof labels] || status;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <Link
          to="/budgets/create"
          className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors"
        >
          + Novo Orçamento
        </Link>
      </div>

      {/* Cards de Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 bg-primary-100 rounded-lg">
              <Icon icon="mdi:file-document-multiple" className="text-2xl text-primary-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Orçamentos</p>
              <p className="text-2xl font-bold text-gray-900">{stats?.total || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-lg">
              <Icon icon="mdi:check-circle" className="text-2xl text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Aprovados</p>
              <p className="text-2xl font-bold text-gray-900">{stats?.approved || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 bg-purple-100 rounded-lg">
              <Icon icon="mdi:account-group" className="text-2xl text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Clientes</p>
              <p className="text-2xl font-bold text-gray-900">{clientsCount}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 bg-orange-100 rounded-lg">
              <Icon icon="mdi:tshirt-crew" className="text-2xl text-orange-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Peças de Roupa</p>
              <p className="text-2xl font-bold text-gray-900">{clothingItemsCount}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Valor Total */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Valor Total</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Valor Total dos Orçamentos:</span>
              <span className="font-semibold">{formatCurrency(stats?.totalValue || 0)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Valor Aprovado:</span>
              <span className="font-semibold text-green-600">{formatCurrency(stats?.approvedValue || 0)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Taxa de Aprovação:</span>
              <span className="font-semibold">
                {stats?.total ? ((stats.approved / stats.total) * 100).toFixed(1) : 0}%
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Status dos Orçamentos</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Rascunhos:</span>
              <span className="font-semibold">{stats?.draft || 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Enviados:</span>
              <span className="font-semibold text-primary-600">{stats?.sent || 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Rejeitados:</span>
              <span className="font-semibold text-red-600">{stats?.rejected || 0}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Orçamentos Recentes */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
          <h3 className="text-lg font-semibold text-gray-900">Orçamentos Recentes</h3>
          <Link
            to="/budgets"
            className="text-primary-600 hover:text-primary-800 text-sm font-medium"
          >
            Ver todos →
          </Link>
        </div>
        <div className="p-6">
          {recentBudgets.length === 0 ? (
            <p className="text-gray-500 text-center py-8">Nenhum orçamento encontrado</p>
          ) : (
            <div className="space-y-4">
              {recentBudgets.map((budget) => (
                <div key={budget.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3">
                      <span className="font-semibold">{budget.budget_number}</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(budget.status)}`}>
                        {getStatusLabel(budget.status)}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">
                      {budget.clients?.name || 'Cliente não definido'}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">{formatCurrency(budget.total)}</p>
                    <p className="text-sm text-gray-500">
                      {new Date(budget.created_at).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Ações Rápidas */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Ações Rápidas</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            to="/clients/create"
            className="flex items-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-colors"
          >
            <Icon icon="mdi:account-plus" className="text-3xl text-primary-600 mr-3" />
            <div>
              <p className="font-medium">Novo Cliente</p>
              <p className="text-sm text-gray-600">Cadastrar cliente</p>
            </div>
          </Link>

          <Link
            to="/clothing-items/create"
            className="flex items-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-colors"
          >
            <Icon icon="mdi:plus-circle" className="text-3xl text-green-600 mr-3" />
            <div>
              <p className="font-medium">Nova Peça</p>
              <p className="text-sm text-gray-600">Cadastrar peça de roupa</p>
            </div>
          </Link>

          <Link
            to="/budgets/create"
            className="flex items-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-colors"
          >
            <Icon icon="mdi:file-document-plus" className="text-3xl text-purple-600 mr-3" />
            <div>
              <p className="font-medium">Novo Orçamento</p>
              <p className="text-sm text-gray-600">Criar orçamento</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}