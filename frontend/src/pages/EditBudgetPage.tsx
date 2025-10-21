import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Icon } from '@iconify/react';
import { budgetsApi, clientsApi, clothingItemsApi, Budget, Client, ClothingItem, BudgetItem } from '../services/api';

export function EditBudgetPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [clients, setClients] = useState<Client[]>([]);
  const [clothingItems, setClothingItems] = useState<ClothingItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingBudget, setLoadingBudget] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [budget, setBudget] = useState<Budget | null>(null);
  
  const [formData, setFormData] = useState({
    client_id: '',
    valid_until: '',
    discount_percentage: 0,
    discount_amount: 0,
    notes: '',
    payment_terms: '',
    delivery_terms: '',
    items: [] as BudgetItem[],
  });

  const [newItem, setNewItem] = useState<BudgetItem>({
    clothing_item_id: '',
    description: '',
    quantity: 1,
    unit_price: 0,
    discount_percentage: 0,
  });

  useEffect(() => {
    if (id) {
      fetchData();
    }
  }, [id]);

  const fetchData = async () => {
    if (!id) {
      setError('ID do orçamento não fornecido');
      setLoadingBudget(false);
      return;
    }

    try {
      setLoadingBudget(true);
      const [budgetData, clientsData, clothingItemsData] = await Promise.all([
        budgetsApi.getById(id),
        clientsApi.getAll(true),
        clothingItemsApi.getAll(true),
      ]);
      
      setBudget(budgetData);
      setClients(clientsData);
      setClothingItems(clothingItemsData);
      
      // Preencher o formulário com os dados do orçamento
      setFormData({
        client_id: budgetData.client_id,
        valid_until: budgetData.valid_until ? budgetData.valid_until.split('T')[0] : '',
        discount_percentage: budgetData.discount_percentage || 0,
        discount_amount: budgetData.discount_amount || 0,
        notes: budgetData.notes || '',
        payment_terms: budgetData.payment_terms || '',
        delivery_terms: budgetData.delivery_terms || '',
        items: budgetData.budget_items || [],
      });
      
      setError(null);
    } catch (err: any) {
      setError('Erro ao carregar orçamento');
      console.error('Error fetching budget:', err);
    } finally {
      setLoadingBudget(false);
    }
  };

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name.includes('percentage') || name.includes('amount') ? parseFloat(value) || 0 : value,
    }));
    setError(null);
  };

  const handleItemChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    if (name === 'clothing_item_id') {
      if (value) {
        const selectedItem = clothingItems.find(item => item.id === value);
        if (selectedItem) {
          setNewItem(prev => ({
            ...prev,
            clothing_item_id: value,
            description: selectedItem.name,
            unit_price: selectedItem.price,
          }));
          return;
        }
      } else {
        setNewItem(prev => ({
          ...prev,
          clothing_item_id: '',
          description: '',
          unit_price: 0,
        }));
        return;
      }
    }

    setNewItem(prev => ({
      ...prev,
      [name]: name === 'quantity' || name === 'unit_price' || name === 'discount_percentage' 
        ? parseFloat(value) || 0 
        : value,
    }));
  };

  const addItem = () => {
    if (!newItem.description.trim()) {
      alert('Descrição do item é obrigatória');
      return;
    }
    
    if (newItem.quantity <= 0) {
      alert('Quantidade deve ser maior que zero');
      return;
    }
    
    if (newItem.unit_price <= 0) {
      alert('Preço unitário deve ser maior que zero');
      return;
    }

    setFormData(prev => ({
      ...prev,
      items: [...prev.items, { ...newItem }],
    }));

    setNewItem({
      clothing_item_id: '',
      description: '',
      quantity: 1,
      unit_price: 0,
      discount_percentage: 0,
    });
  };

  const removeItem = (index: number) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));
  };

  const editItem = (index: number, updatedItem: BudgetItem) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.map((item, i) => i === index ? updatedItem : item),
    }));
  };

  const calculateItemTotal = (item: BudgetItem) => {
    const subtotal = item.quantity * item.unit_price;
    const discount = (item.discount_percentage || 0) / 100;
    return subtotal * (1 - discount);
  };

  const calculateSubtotal = () => {
    return formData.items.reduce((sum, item) => sum + calculateItemTotal(item), 0);
  };

  const calculateTotal = () => {
    const subtotal = calculateSubtotal();
    const percentageDiscount = (formData.discount_percentage || 0) / 100 * subtotal;
    const amountDiscount = formData.discount_amount || 0;
    return subtotal - percentageDiscount - amountDiscount;
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.client_id) {
      setError('Cliente é obrigatório');
      return;
    }

    if (formData.items.length === 0) {
      setError('Adicione pelo menos um item ao orçamento');
      return;
    }

    if (!id) {
      setError('ID do orçamento não fornecido');
      return;
    }

    // Validar cada item individualmente
    for (let i = 0; i < formData.items.length; i++) {
      const item = formData.items[i];
      if (!item.description || !item.description.trim()) {
        setError(`Item ${i + 1}: Descrição é obrigatória`);
        return;
      }
      if (item.quantity <= 0) {
        setError(`Item ${i + 1}: Quantidade deve ser maior que zero`);
        return;
      }
      if (item.unit_price <= 0) {
        setError(`Item ${i + 1}: Preço deve ser maior que zero`);
        return;
      }
    }

    // Preparar dados para atualização
    const updateData = {
      client_id: formData.client_id,
      valid_until: formData.valid_until || undefined,
      discount_percentage: formData.discount_percentage || 0,
      discount_amount: formData.discount_amount || 0,
      notes: formData.notes || undefined,
      payment_terms: formData.payment_terms || undefined,
      delivery_terms: formData.delivery_terms || undefined,
      items: formData.items.map(item => ({
        clothing_item_id: item.clothing_item_id || undefined,
        description: item.description.trim(),
        quantity: Number(item.quantity),
        unit_price: Number(item.unit_price),
        discount_percentage: Number(item.discount_percentage) || 0,
      }))
    };

    try {
      setLoading(true);
      // Nota: assumindo que existe um método update no budgetsApi
      // Se não existir, você precisará implementá-lo na API
      await budgetsApi.update(id, updateData);
      navigate('/budgets');
    } catch (err: any) {
      console.error('Erro completo:', err);
      if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else if (err.response?.data) {
        setError(`Erro: ${JSON.stringify(err.response.data)}`);
      } else {
        setError('Erro ao atualizar orçamento. Verifique se a API está rodando.');
      }
    } finally {
      setLoading(false);
    }
  };

  if (loadingBudget) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!budget) {
    return (
      <div className="text-center py-12">
        <Icon icon="mdi:alert-circle" className="mx-auto text-6xl text-red-400 mb-4" />
        <p className="text-gray-600 mb-4">Orçamento não encontrado.</p>
        <button
          onClick={() => navigate('/budgets')}
          className="bg-primary-600 text-white px-4 py-2 rounded hover:bg-primary-700 transition-colors"
        >
          Voltar para Lista
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Editar Orçamento</h1>
            <p className="text-gray-600 mt-2">
              Orçamento #{budget.budget_number} - {budget.clients?.name}
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <span
              className={`px-3 py-1 rounded-full text-sm font-medium ${
                budget.status === 'draft' ? 'bg-gray-100 text-gray-800' :
                budget.status === 'sent' ? 'bg-primary-100 text-primary-800' :
                budget.status === 'approved' ? 'bg-green-100 text-green-800' :
                budget.status === 'rejected' ? 'bg-red-100 text-red-800' :
                'bg-yellow-100 text-yellow-800'
              }`}
            >
              {budget.status === 'draft' ? 'Rascunho' :
               budget.status === 'sent' ? 'Enviado' :
               budget.status === 'approved' ? 'Aprovado' :
               budget.status === 'rejected' ? 'Rejeitado' :
               'Expirado'}
            </span>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Informações Básicas */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Informações Básicas</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="client_id" className="block text-sm font-medium text-gray-700 mb-2">
                Cliente *
              </label>
              <select
                id="client_id"
                name="client_id"
                value={formData.client_id}
                onChange={handleFormChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                required
              >
                <option value="">Selecione um cliente</option>
                {clients.map((client) => (
                  <option key={client.id} value={client.id}>
                    {client.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="valid_until" className="block text-sm font-medium text-gray-700 mb-2">
                Válido até
              </label>
              <input
                type="date"
                id="valid_until"
                name="valid_until"
                value={formData.valid_until}
                onChange={handleFormChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>
        </div>

        {/* Itens do Orçamento */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Itens do Orçamento</h3>
          
          {/* Adicionar Item */}
          <div className="border border-gray-200 rounded-lg p-4 mb-4">
            <h4 className="font-medium text-gray-900 mb-3">Adicionar Item</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Peça de Roupa
                </label>
                <select
                  name="clothing_item_id"
                  value={newItem.clothing_item_id}
                  onChange={handleItemChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="">Selecionar peça</option>
                  {clothingItems.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Descrição *
                </label>
                <input
                  type="text"
                  name="description"
                  value={newItem.description}
                  onChange={handleItemChange}
                  placeholder="Descrição do item"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Quantidade *
                </label>
                <input
                  type="number"
                  name="quantity"
                  value={newItem.quantity}
                  onChange={handleItemChange}
                  min="0.01"
                  step="0.01"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Preço Unitário *
                </label>
                <input
                  type="number"
                  name="unit_price"
                  value={newItem.unit_price}
                  onChange={handleItemChange}
                  min="0"
                  step="0.01"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  required
                />
              </div>
              
              <div className="flex items-end">
                <button
                  type="button"
                  onClick={addItem}
                  disabled={!newItem.description.trim() || newItem.quantity <= 0 || newItem.unit_price <= 0}
                  className="w-full bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 transition-colors flex items-center justify-center disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                  <Icon icon="mdi:plus" className="mr-1" />
                  Adicionar
                </button>
              </div>
            </div>
          </div>

          {/* Lista de Itens */}
          {formData.items.length > 0 ? (
            <div className="space-y-2">
              <h4 className="font-medium text-gray-900 flex items-center">
                <Icon icon="mdi:check-circle" className="mr-2 text-green-500" />
                Itens no Orçamento ({formData.items.length})
              </h4>
              {formData.items.map((item, index) => (
                <ItemEditor
                  key={index}
                  item={item}
                  index={index}
                  onEdit={editItem}
                  onRemove={removeItem}
                  calculateItemTotal={calculateItemTotal}
                  formatCurrency={formatCurrency}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-6 text-gray-500">
              <Icon icon="mdi:package-variant" className="mx-auto text-4xl mb-2" />
              <p>Nenhum item no orçamento</p>
              <p className="text-sm">Adicione itens ao orçamento acima</p>
            </div>
          )}
        </div>

        {/* Descontos e Totais */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Descontos e Totais</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label htmlFor="discount_percentage" className="block text-sm font-medium text-gray-700 mb-2">
                Desconto (%)
              </label>
              <input
                type="number"
                id="discount_percentage"
                name="discount_percentage"
                value={formData.discount_percentage}
                onChange={handleFormChange}
                min="0"
                max="100"
                step="0.01"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>

            <div>
              <label htmlFor="discount_amount" className="block text-sm font-medium text-gray-700 mb-2">
                Desconto (R$)
              </label>
              <input
                type="number"
                id="discount_amount"
                name="discount_amount"
                value={formData.discount_amount}
                onChange={handleFormChange}
                min="0"
                step="0.01"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>

          <div className="border-t border-gray-200 pt-4">
            <div className="flex justify-between text-lg">
              <span>Subtotal:</span>
              <span>{formatCurrency(calculateSubtotal())}</span>
            </div>
            <div className="flex justify-between text-xl font-bold text-green-600">
              <span>Total:</span>
              <span>{formatCurrency(calculateTotal())}</span>
            </div>
          </div>
        </div>

        {/* Observações e Termos */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Observações e Termos</h3>
          <div className="space-y-4">
            <div>
              <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-2">
                Observações
              </label>
              <textarea
                id="notes"
                name="notes"
                value={formData.notes}
                onChange={handleFormChange}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Observações gerais sobre o orçamento"
              />
            </div>

            <div>
              <label htmlFor="payment_terms" className="block text-sm font-medium text-gray-700 mb-2">
                Condições de Pagamento
              </label>
              <input
                type="text"
                id="payment_terms"
                name="payment_terms"
                value={formData.payment_terms}
                onChange={handleFormChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Ex: 30% na contratação, 70% na entrega"
              />
            </div>

            <div>
              <label htmlFor="delivery_terms" className="block text-sm font-medium text-gray-700 mb-2">
                Condições de Entrega
              </label>
              <input
                type="text"
                id="delivery_terms"
                name="delivery_terms"
                value={formData.delivery_terms}
                onChange={handleFormChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Ex: Prazo de 30 dias úteis"
              />
            </div>
          </div>
        </div>

        {/* Informações do Orçamento */}
        <div className="bg-gray-50 rounded-lg p-4">
          <h4 className="font-medium text-gray-900 mb-2 flex items-center">
            <Icon icon="mdi:information" className="mr-2 text-primary-500" />
            Informações do Orçamento
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
            <div>
              <p><strong>Número:</strong> {budget.budget_number}</p>
              <p><strong>Criado em:</strong> {new Date(budget.created_at).toLocaleDateString('pt-BR')}</p>
            </div>
            <div>
              <p><strong>Última atualização:</strong> {new Date(budget.updated_at).toLocaleDateString('pt-BR')}</p>
              <p><strong>Status:</strong> {budget.status}</p>
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        <div className="flex gap-3 pt-4">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-primary-600 text-white py-3 px-4 rounded-md hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Atualizando...
              </>
            ) : (
              <>
                <Icon icon="mdi:content-save" className="mr-2" />
                Salvar Alterações
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => navigate('/budgets')}
            className="flex-1 bg-gray-300 text-gray-700 py-3 px-4 rounded-md hover:bg-gray-400 transition-colors flex items-center justify-center"
          >
            <Icon icon="mdi:cancel" className="mr-2" />
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
}

// Componente para editar item individual
interface ItemEditorProps {
  item: BudgetItem;
  index: number;
  onEdit: (index: number, item: BudgetItem) => void;
  onRemove: (index: number) => void;
  calculateItemTotal: (item: BudgetItem) => number;
  formatCurrency: (value: number) => string;
}

function ItemEditor({ item, index, onEdit, onRemove, calculateItemTotal, formatCurrency }: ItemEditorProps) {
  const [editing, setEditing] = useState(false);
  const [editItem, setEditItem] = useState<BudgetItem>(item);

  const handleSave = () => {
    if (!editItem.description.trim()) {
      alert('Descrição é obrigatória');
      return;
    }
    if (editItem.quantity <= 0) {
      alert('Quantidade deve ser maior que zero');
      return;
    }
    if (editItem.unit_price <= 0) {
      alert('Preço deve ser maior que zero');
      return;
    }
    
    onEdit(index, editItem);
    setEditing(false);
  };

  const handleCancel = () => {
    setEditItem(item);
    setEditing(false);
  };

  if (editing) {
    return (
      <div className="p-3 bg-primary-50 rounded-lg border border-primary-200">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-3">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Descrição</label>
            <input
              type="text"
              value={editItem.description}
              onChange={(e) => setEditItem(prev => ({ ...prev, description: e.target.value }))}
              className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-primary-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Quantidade</label>
            <input
              type="number"
              value={editItem.quantity}
              onChange={(e) => setEditItem(prev => ({ ...prev, quantity: parseFloat(e.target.value) || 0 }))}
              min="0.01"
              step="0.01"
              className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-primary-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Preço Unit.</label>
            <input
              type="number"
              value={editItem.unit_price}
              onChange={(e) => setEditItem(prev => ({ ...prev, unit_price: parseFloat(e.target.value) || 0 }))}
              min="0"
              step="0.01"
              className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-primary-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Desc. (%)</label>
            <input
              type="number"
              value={editItem.discount_percentage || 0}
              onChange={(e) => setEditItem(prev => ({ ...prev, discount_percentage: parseFloat(e.target.value) || 0 }))}
              min="0"
              max="100"
              step="0.01"
              className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-primary-500"
            />
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleSave}
            className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700 transition-colors flex items-center"
          >
            <Icon icon="mdi:check" className="mr-1" />
            Salvar
          </button>
          <button
            onClick={handleCancel}
            className="bg-gray-300 text-gray-700 px-3 py-1 rounded text-sm hover:bg-gray-400 transition-colors flex items-center"
          >
            <Icon icon="mdi:close" className="mr-1" />
            Cancelar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
      <div className="flex-1">
        <p className="font-medium">{item.description}</p>
        <p className="text-sm text-gray-600">
          {item.quantity} × {formatCurrency(item.unit_price)} = {formatCurrency(calculateItemTotal(item))}
          {item.discount_percentage > 0 && (
            <span className="text-red-600 ml-2">({item.discount_percentage}% desc.)</span>
          )}
        </p>
      </div>
      <div className="flex gap-2">
        <button
          onClick={() => setEditing(true)}
          className="text-primary-600 hover:text-primary-800 transition-colors p-1"
          title="Editar item"
        >
          <Icon icon="mdi:pencil" className="text-lg" />
        </button>
        <button
          onClick={() => onRemove(index)}
          className="text-red-600 hover:text-red-800 transition-colors p-1"
          title="Remover item"
        >
          <Icon icon="mdi:delete" className="text-lg" />
        </button>
      </div>
    </div>
  );
}