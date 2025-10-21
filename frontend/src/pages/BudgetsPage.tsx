import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '@iconify/react';
import { budgetsApi, Budget } from '../services/api';

export function BudgetsPage() {
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('');

  useEffect(() => {
    fetchBudgets();
  }, [statusFilter]);

  const fetchBudgets = async () => {
    try {
      setLoading(true);
      const data = await budgetsApi.getAll(statusFilter || undefined);
      setBudgets(data);
      setError(null);
    } catch (err) {
      setError('Erro ao carregar orçamentos');
      console.error('Error fetching budgets:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (id: string, newStatus: string) => {
    try {
      await budgetsApi.updateStatus(id, newStatus);
      fetchBudgets();
    } catch (err) {
      alert('Erro ao atualizar status do orçamento');
      console.error('Error updating budget status:', err);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Tem certeza que deseja deletar este orçamento?')) {
      try {
        await budgetsApi.delete(id);
        setBudgets(budgets.filter(budget => budget.id !== id));
      } catch (err) {
        alert('Erro ao deletar orçamento');
        console.error('Error deleting budget:', err);
      }
    }
  };

  const handleDuplicate = async (id: string) => {
    try {
      await budgetsApi.duplicate(id);
      fetchBudgets();
    } catch (err) {
      alert('Erro ao duplicar orçamento');
      console.error('Error duplicating budget:', err);
    }
  };

  const handleSendEmail = async (id: string, clientEmail?: string) => {
    const email = clientEmail || prompt('Digite o email para envio (deixe vazio para usar o email do cliente):');
    if (email === null) return; // User cancelled
    
    try {
      const result = await budgetsApi.sendEmail(id, email || undefined);
      alert(`Email enviado com sucesso para: ${result.sentTo}`);
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Erro ao enviar email';
      alert(errorMessage);
      console.error('Error sending email:', err);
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

  const getStatusIcon = (status: string) => {
    const icons = {
      draft: 'mdi:file-document-edit',
      sent: 'mdi:send',
      approved: 'mdi:check-circle',
      rejected: 'mdi:close-circle',
      expired: 'mdi:clock-alert',
    };
    return icons[status as keyof typeof icons] || 'mdi:file-document';
  };

  const statusOptions = [
    { value: '', label: 'Todos os Status' },
    { value: 'draft', label: 'Rascunho' },
    { value: 'sent', label: 'Enviado' },
    { value: 'approved', label: 'Aprovado' },
    { value: 'rejected', label: 'Rejeitado' },
    { value: 'expired', label: 'Expirado' },
  ];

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
        <h1 className="text-3xl font-bold text-gray-900">Orçamentos</h1>
        <Link
          to="/budgets/create"
          className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors flex items-center space-x-2"
        >
          <Icon icon="mdi:plus" />
          <span>Novo Orçamento</span>
        </Link>
      </div>

      {/* Filtros */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <label htmlFor="status-filter" className="block text-sm font-medium text-gray-700 mb-2">
              Filtrar por Status
            </label>
            <select
              id="status-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              {statusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-end">
            <button
              onClick={() => setStatusFilter('')}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition-colors"
            >
              Limpar Filtros
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Lista de Orçamentos */}
      {budgets.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <Icon icon="mdi:file-document-multiple" className="mx-auto text-6xl text-gray-400 mb-4" />
          <p className="text-gray-600 mb-4">Nenhum orçamento encontrado.</p>
          <Link
            to="/budgets/create"
            className="inline-block bg-primary-600 text-white px-4 py-2 rounded hover:bg-primary-700 transition-colors"
          >
            Criar primeiro orçamento
          </Link>
        </div>
      ) : (
        <div className="grid gap-6">
          {budgets.map((budget) => (
            <div key={budget.id} className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow">
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-xl font-semibold text-gray-900">
                        {budget.budget_number}
                      </h3>
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(budget.status)}`}>
                        <Icon icon={getStatusIcon(budget.status)} className="inline mr-1" />
                        {getStatusLabel(budget.status)}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                      <div className="flex items-center">
                        <Icon icon="mdi:account" className="mr-2 text-gray-400" />
                        <span>Cliente: {budget.clients?.name || 'Não definido'}</span>
                      </div>
                      
                      <div className="flex items-center">
                        <Icon icon="mdi:calendar" className="mr-2 text-gray-400" />
                        <span>Criado em: {new Date(budget.created_at).toLocaleDateString('pt-BR')}</span>
                      </div>
                      
                      {budget.valid_until && (
                        <div className="flex items-center">
                          <Icon icon="mdi:calendar-clock" className="mr-2 text-gray-400" />
                          <span>Válido até: {new Date(budget.valid_until).toLocaleDateString('pt-BR')}</span>
                        </div>
                      )}
                      
                      <div className="flex items-center">
                        <Icon icon="mdi:currency-usd" className="mr-2 text-gray-400" />
                        <span className="font-semibold text-lg text-green-600">
                          {formatCurrency(budget.total)}
                        </span>
                      </div>
                    </div>

                    {budget.notes && (
                      <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                        <p className="text-sm text-gray-700">{budget.notes}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Ações */}
                <div className="flex flex-wrap gap-2 pt-4 border-t border-gray-200">
                  <Link
                    to={`/budgets/${budget.id}`}
                    className="flex items-center px-3 py-1 bg-primary-100 text-primary-700 rounded hover:bg-primary-200 transition-colors"
                  >
                    <Icon icon="mdi:eye" className="mr-1" />
                    Ver
                  </Link>
                  
                  <Link
                    to={`/budgets/${budget.id}/edit`}
                    className="flex items-center px-3 py-1 bg-yellow-100 text-yellow-700 rounded hover:bg-yellow-200 transition-colors"
                  >
                    <Icon icon="mdi:pencil" className="mr-1" />
                    Editar
                  </Link>
                  
                  <button
                    onClick={() => handleDuplicate(budget.id)}
                    className="flex items-center px-3 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200 transition-colors"
                  >
                    <Icon icon="mdi:content-copy" className="mr-1" />
                    Duplicar
                  </button>

                  <button
                    onClick={() => handleSendEmail(budget.id, budget.clients?.email)}
                    className="flex items-center px-3 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors"
                  >
                    <Icon icon="mdi:email-send" className="mr-1" />
                    Enviar Email
                  </button>

                  {/* Status Actions */}
                  {budget.status === 'draft' && (
                    <button
                      onClick={() => handleStatusUpdate(budget.id, 'sent')}
                      className="flex items-center px-3 py-1 bg-primary-100 text-primary-700 rounded hover:bg-primary-200 transition-colors"
                    >
                      <Icon icon="mdi:send" className="mr-1" />
                      Enviar
                    </button>
                  )}
                  
                  {budget.status === 'sent' && (
                    <>
                      <button
                        onClick={() => handleStatusUpdate(budget.id, 'approved')}
                        className="flex items-center px-3 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200 transition-colors"
                      >
                        <Icon icon="mdi:check" className="mr-1" />
                        Aprovar
                      </button>
                      <button
                        onClick={() => handleStatusUpdate(budget.id, 'rejected')}
                        className="flex items-center px-3 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors"
                      >
                        <Icon icon="mdi:close" className="mr-1" />
                        Rejeitar
                      </button>
                    </>
                  )}

                  <button
                    onClick={() => handleDelete(budget.id)}
                    className="flex items-center px-3 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors ml-auto"
                  >
                    <Icon icon="mdi:delete" className="mr-1" />
                    Deletar
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="text-center text-gray-600">
        Total: {budgets.length} orçamento{budgets.length !== 1 ? 's' : ''}
      </div>
    </div>
  );
}