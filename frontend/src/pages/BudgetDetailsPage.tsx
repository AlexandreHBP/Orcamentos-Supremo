import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Icon } from '@iconify/react';
import { budgetsApi } from '../services/api';

interface BudgetDetails {
  id: string;
  budget_number: string;
  status: string;
  valid_until?: string;
  discount_percentage: number;
  discount_amount: number;
  subtotal: number;
  total: number;
  notes?: string;
  payment_terms?: string;
  delivery_terms?: string;
  created_at: string;
  updated_at: string;
  sent_at?: string;
  approved_at?: string;
  rejected_at?: string;
  clients?: {
    id: string;
    name: string;
    email?: string;
    phone?: string;
    document?: string;
    address?: string;
    city?: string;
    state?: string;
  };
  users?: {
    name: string;
    email: string;
  };
  budget_items?: Array<{
    id: string;
    description: string;
    quantity: number;
    unit_price: number;
    discount_percentage: number;
    total: number;
    services?: {
      name: string;
      description?: string;
      unit: string;
      category?: string;
    };
  }>;
}

export function BudgetDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [budget, setBudget] = useState<BudgetDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      fetchBudget();
    }
  }, [id]);

  const fetchBudget = async () => {
    try {
      setLoading(true);
      const data = await budgetsApi.getById(id!);
      setBudget(data);
      setError(null);
    } catch (err) {
      setError('Erro ao carregar orçamento');
      console.error('Error fetching budget:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (newStatus: string) => {
    try {
      await budgetsApi.updateStatus(id!, newStatus);
      fetchBudget();
    } catch (err) {
      alert('Erro ao atualizar status do orçamento');
      console.error('Error updating budget status:', err);
    }
  };

  const handleDelete = async () => {
    if (confirm('Tem certeza que deseja deletar este orçamento?')) {
      try {
        await budgetsApi.delete(id!);
        navigate('/budgets');
      } catch (err) {
        alert('Erro ao deletar orçamento');
        console.error('Error deleting budget:', err);
      }
    }
  };

  const handleDuplicate = async () => {
    try {
      await budgetsApi.duplicate(id!);
      navigate('/budgets');
    } catch (err) {
      alert('Erro ao duplicar orçamento');
      console.error('Error duplicating budget:', err);
    }
  };

  const handleSendEmail = async () => {
    const email = budget?.clients?.email || prompt('Digite o email para envio:');
    if (email === null) return; // User cancelled
    
    try {
      const result = await budgetsApi.sendEmail(id!, email || undefined);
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

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (error || !budget) {
    return (
      <div className="text-center py-12">
        <Icon icon="mdi:alert-circle" className="mx-auto text-6xl text-red-400 mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Orçamento não encontrado</h2>
        <p className="text-gray-600 mb-4">{error || 'O orçamento solicitado não foi encontrado.'}</p>
        <Link
          to="/budgets"
          className="inline-block bg-primary-600 text-white px-4 py-2 rounded hover:bg-primary-700 transition-colors"
        >
          Voltar para Orçamentos
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <div className="flex items-center space-x-3 mb-2">
            <h1 className="text-3xl font-bold text-gray-900">{budget.budget_number}</h1>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(budget.status)}`}>
              <Icon icon={getStatusIcon(budget.status)} className="inline mr-1" />
              {getStatusLabel(budget.status)}
            </span>
          </div>
          <p className="text-gray-600">
            Criado em {new Date(budget.created_at).toLocaleDateString('pt-BR')} às{' '}
            {new Date(budget.created_at).toLocaleTimeString('pt-BR')}
          </p>
        </div>

        <div className="flex space-x-2">
          <Link
            to={`/budgets/${budget.id}/edit`}
            className="bg-yellow-600 text-white px-4 py-2 rounded-lg hover:bg-yellow-700 transition-colors flex items-center space-x-2"
          >
            <Icon icon="mdi:pencil" />
            <span>Editar</span>
          </Link>
          <Link
            to="/budgets"
            className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors flex items-center space-x-2"
          >
            <Icon icon="mdi:arrow-left" />
            <span>Voltar</span>
          </Link>
        </div>
      </div>

      {/* Informações do Cliente */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
          <Icon icon="mdi:account" className="mr-2" />
          Informações do Cliente
        </h2>
        {budget.clients ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="font-semibold text-lg">{budget.clients.name}</p>
              {budget.clients.email && (
                <p className="text-gray-600 flex items-center mt-1">
                  <Icon icon="mdi:email" className="mr-2 text-gray-400" />
                  {budget.clients.email}
                </p>
              )}
              {budget.clients.phone && (
                <p className="text-gray-600 flex items-center mt-1">
                  <Icon icon="mdi:phone" className="mr-2 text-gray-400" />
                  {budget.clients.phone}
                </p>
              )}
              {budget.clients.document && (
                <p className="text-gray-600 flex items-center mt-1">
                  <Icon icon="mdi:card-account-details" className="mr-2 text-gray-400" />
                  {budget.clients.document}
                </p>
              )}
            </div>
            {budget.clients.address && (
              <div>
                <p className="text-gray-600 flex items-start">
                  <Icon icon="mdi:map-marker" className="mr-2 text-gray-400 mt-1" />
                  <span>
                    {budget.clients.address}
                    {budget.clients.city && budget.clients.state && (
                      <><br />{budget.clients.city}, {budget.clients.state}</>
                    )}
                  </span>
                </p>
              </div>
            )}
          </div>
        ) : (
          <p className="text-gray-500">Cliente não definido</p>
        )}
      </div>

      {/* Itens do Orçamento */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
          <Icon icon="mdi:format-list-bulleted" className="mr-2" />
          Itens do Orçamento
        </h2>
        {budget.budget_items && budget.budget_items.length > 0 ? (
          <div className="space-y-4">
            {budget.budget_items.map((item, index) => (
              <div key={item.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">{item.description}</h3>
                    {item.services && (
                      <p className="text-sm text-gray-600 mt-1">
                        Categoria: {item.services.category || 'Não definida'} | 
                        Unidade: {item.services.unit}
                      </p>
                    )}
                    <div className="mt-2 text-sm text-gray-600">
                      <span>Quantidade: {item.quantity}</span>
                      <span className="mx-2">•</span>
                      <span>Preço unitário: {formatCurrency(item.unit_price)}</span>
                      {item.discount_percentage > 0 && (
                        <>
                          <span className="mx-2">•</span>
                          <span className="text-red-600">Desconto: {item.discount_percentage}%</span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-semibold">{formatCurrency(item.total)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500">Nenhum item adicionado</p>
        )}
      </div>

      {/* Resumo Financeiro */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
          <Icon icon="mdi:calculator" className="mr-2" />
          Resumo Financeiro
        </h2>
        <div className="space-y-3">
          <div className="flex justify-between">
            <span className="text-gray-600">Subtotal:</span>
            <span className="font-semibold">{formatCurrency(budget.subtotal)}</span>
          </div>
          {budget.discount_percentage > 0 && (
            <div className="flex justify-between text-red-600">
              <span>Desconto ({budget.discount_percentage}%):</span>
              <span>-{formatCurrency((budget.discount_percentage / 100) * budget.subtotal)}</span>
            </div>
          )}
          {budget.discount_amount > 0 && (
            <div className="flex justify-between text-red-600">
              <span>Desconto (valor fixo):</span>
              <span>-{formatCurrency(budget.discount_amount)}</span>
            </div>
          )}
          <div className="border-t border-gray-200 pt-3">
            <div className="flex justify-between text-xl font-bold text-green-600">
              <span>Total:</span>
              <span>{formatCurrency(budget.total)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Informações Adicionais */}
      {(budget.notes || budget.payment_terms || budget.delivery_terms || budget.valid_until) && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
            <Icon icon="mdi:information" className="mr-2" />
            Informações Adicionais
          </h2>
          <div className="space-y-4">
            {budget.valid_until && (
              <div>
                <h3 className="font-semibold text-gray-900">Válido até:</h3>
                <p className="text-gray-600">
                  {new Date(budget.valid_until).toLocaleDateString('pt-BR')}
                </p>
              </div>
            )}
            
            {budget.payment_terms && (
              <div>
                <h3 className="font-semibold text-gray-900">Condições de Pagamento:</h3>
                <p className="text-gray-600">{budget.payment_terms}</p>
              </div>
            )}
            
            {budget.delivery_terms && (
              <div>
                <h3 className="font-semibold text-gray-900">Condições de Entrega:</h3>
                <p className="text-gray-600">{budget.delivery_terms}</p>
              </div>
            )}
            
            {budget.notes && (
              <div>
                <h3 className="font-semibold text-gray-900">Observações:</h3>
                <p className="text-gray-600">{budget.notes}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Histórico de Status */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
          <Icon icon="mdi:history" className="mr-2" />
          Histórico
        </h2>
        <div className="space-y-3">
          <div className="flex items-center text-sm text-gray-600">
            <Icon icon="mdi:plus-circle" className="mr-2 text-green-500" />
            <span>Criado em {new Date(budget.created_at).toLocaleString('pt-BR')}</span>
          </div>
          
          {budget.sent_at && (
            <div className="flex items-center text-sm text-gray-600">
              <Icon icon="mdi:send" className="mr-2 text-primary-500" />
              <span>Enviado em {new Date(budget.sent_at).toLocaleString('pt-BR')}</span>
            </div>
          )}
          
          {budget.approved_at && (
            <div className="flex items-center text-sm text-gray-600">
              <Icon icon="mdi:check-circle" className="mr-2 text-green-500" />
              <span>Aprovado em {new Date(budget.approved_at).toLocaleString('pt-BR')}</span>
            </div>
          )}
          
          {budget.rejected_at && (
            <div className="flex items-center text-sm text-gray-600">
              <Icon icon="mdi:close-circle" className="mr-2 text-red-500" />
              <span>Rejeitado em {new Date(budget.rejected_at).toLocaleString('pt-BR')}</span>
            </div>
          )}
        </div>
      </div>

      {/* Ações */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Ações</h2>
        <div className="flex flex-wrap gap-3">
          {budget.status === 'draft' && (
            <button
              onClick={() => handleStatusUpdate('sent')}
              className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors flex items-center space-x-2"
            >
              <Icon icon="mdi:send" />
              <span>Enviar Orçamento</span>
            </button>
          )}
          
          {budget.status === 'sent' && (
            <>
              <button
                onClick={() => handleStatusUpdate('approved')}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
              >
                <Icon icon="mdi:check" />
                <span>Aprovar</span>
              </button>
              <button
                onClick={() => handleStatusUpdate('rejected')}
                className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors flex items-center space-x-2"
              >
                <Icon icon="mdi:close" />
                <span>Rejeitar</span>
              </button>
            </>
          )}

          <button
            onClick={handleSendEmail}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
          >
            <Icon icon="mdi:email-send" />
            <span>Enviar Email</span>
          </button>

          <button
            onClick={handleDuplicate}
            className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors flex items-center space-x-2"
          >
            <Icon icon="mdi:content-copy" />
            <span>Duplicar</span>
          </button>

          <button
            onClick={handleDelete}
            className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors flex items-center space-x-2 ml-auto"
          >
            <Icon icon="mdi:delete" />
            <span>Deletar</span>
          </button>
        </div>
      </div>
    </div>
  );
}