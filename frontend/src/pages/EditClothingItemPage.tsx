import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Icon } from '@iconify/react';
import { clothingItemsApi, ClothingItem, CreateClothingItemData } from '../services/api';
import { GenerateSizesModal } from '../components/GenerateSizesModal';

export function EditClothingItemPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingItem, setLoadingItem] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [clothingItem, setClothingItem] = useState<ClothingItem | null>(null);
  const [showGenerateSizesModal, setShowGenerateSizesModal] = useState(false);
  
  const [formData, setFormData] = useState<CreateClothingItemData & { active: boolean }>({
    name: '',
    description: '',
    price: 0,
    unit: 'un',
    category: '',
    active: true,
  });

  const [showNewCategory, setShowNewCategory] = useState(false);
  const [newCategory, setNewCategory] = useState('');

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    if (!id) {
      setError('ID da peça não fornecido');
      setLoadingItem(false);
      return;
    }

    try {
      setLoadingItem(true);
      const [itemData, categoriesData] = await Promise.all([
        clothingItemsApi.getById(id),
        clothingItemsApi.getCategories(),
      ]);
      
      setClothingItem(itemData);
      setFormData({
        name: itemData.name,
        description: itemData.description || '',
        price: itemData.price,
        unit: itemData.unit,
        category: itemData.category || '',
        active: itemData.active,
      });
      setCategories(categoriesData);
      setError(null);
    } catch (err: any) {
      setError('Erro ao carregar peça de roupa');
      console.error('Error fetching clothing item:', err);
    } finally {
      setLoadingItem(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' 
        ? (e.target as HTMLInputElement).checked
        : name === 'price' 
        ? parseFloat(value) || 0 
        : value,
    }));
    setError(null);
  };

  const handleAddCategory = () => {
    if (newCategory.trim() && !categories.includes(newCategory.trim())) {
      const category = newCategory.trim();
      setCategories(prev => [...prev, category].sort());
      setFormData(prev => ({ ...prev, category }));
      setNewCategory('');
      setShowNewCategory(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      setError('Nome é obrigatório');
      return;
    }

    if (formData.price <= 0) {
      setError('Preço deve ser maior que zero');
      return;
    }

    if (!id) {
      setError('ID da peça não fornecido');
      return;
    }

    try {
      setLoading(true);
      const updatedItem = await clothingItemsApi.update(id, {
        name: formData.name.trim(),
        description: formData.description?.trim() || undefined,
        price: formData.price,
        unit: formData.unit,
        category: formData.category?.trim() || undefined,
      });
      
      setClothingItem(updatedItem);
      navigate('/clothing-items');
    } catch (err: any) {
      if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError('Erro ao atualizar peça de roupa. Verifique se a API está rodando.');
      }
      console.error('Error updating clothing item:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleActive = async () => {
    if (!id || !clothingItem) return;

    try {
      const updatedItem = await clothingItemsApi.update(id, {
        ...formData,
        active: !formData.active,
      });
      
      setFormData(prev => ({ ...prev, active: !prev.active }));
      setClothingItem(updatedItem);
    } catch (err: any) {
      setError('Erro ao alterar status da peça');
      console.error('Error toggling active status:', err);
    }
  };

  const commonUnits = [
    'un', 'peça', 'par', 'conjunto', 'kit', 'metro', 'cm', 'm²', 
    'tamanho', 'grade', 'dúzia', 'pacote', 'caixa'
  ];

  if (loadingItem) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!clothingItem) {
    return (
      <div className="text-center py-12">
        <Icon icon="mdi:alert-circle" className="mx-auto text-6xl text-red-400 mb-4" />
        <p className="text-gray-600 mb-4">Peça de roupa não encontrada.</p>
        <button
          onClick={() => navigate('/clothing-items')}
          className="bg-primary-600 text-white px-4 py-2 rounded hover:bg-primary-700 transition-colors"
        >
          Voltar para Lista
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Editar Peça de Roupa</h1>
            <p className="text-gray-600 mt-2">Atualize as informações da peça: {clothingItem.name}</p>
          </div>
          <div className="flex items-center space-x-3">
            <span
              className={`px-3 py-1 rounded-full text-sm font-medium ${
                formData.active
                  ? 'bg-green-100 text-green-800'
                  : 'bg-red-100 text-red-800'
              }`}
            >
              {formData.active ? 'Ativa' : 'Inativa'}
            </span>
            <button
              onClick={handleToggleActive}
              className={`px-4 py-2 rounded-md transition-colors ${
                formData.active
                  ? 'bg-red-600 text-white hover:bg-red-700'
                  : 'bg-green-600 text-white hover:bg-green-700'
              }`}
            >
              {formData.active ? 'Desativar' : 'Ativar'}
            </button>
          </div>
        </div>
      </div>
      
      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-6 space-y-6">
        {/* Informações Básicas */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Informações Básicas</h3>
          <div className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                Nome da Peça *
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Ex: Camisa Social, Calça Jeans, Vestido Longo"
                required
              />
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                Descrição
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Descreva detalhes sobre a peça de roupa (material, cor, estilo, etc.)"
              />
            </div>
          </div>
        </div>

        {/* Preço e Unidade */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Precificação</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-2">
                Preço *
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2 text-gray-500">R$</span>
                <input
                  type="number"
                  id="price"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="0,00"
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="unit" className="block text-sm font-medium text-gray-700 mb-2">
                Unidade
              </label>
              <select
                id="unit"
                name="unit"
                value={formData.unit}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                {commonUnits.map(unit => (
                  <option key={unit} value={unit}>{unit}</option>
                ))}
              </select>
            </div>
          </div>
          
          <div className="mt-3 p-3 bg-primary-50 rounded-lg">
            <p className="text-sm text-primary-800">
              <Icon icon="mdi:information" className="inline mr-1" />
              Preço por {formData.unit}: <strong>{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(formData.price)}</strong>
            </p>
          </div>
        </div>

        {/* Categoria */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Organização</h3>
          <div className="space-y-4">
            <div>
              <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
                Categoria
              </label>
              <div className="flex space-x-2">
                <select
                  id="category"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="">Selecione uma categoria</option>
                  {categories.map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setShowNewCategory(!showNewCategory)}
                  className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors flex items-center space-x-2"
                >
                  <Icon icon="mdi:plus" />
                  <span>Nova</span>
                </button>
              </div>
            </div>

            {showNewCategory && (
              <div className="p-4 border border-green-200 rounded-lg bg-green-50">
                <label htmlFor="newCategory" className="block text-sm font-medium text-green-800 mb-2">
                  Nova Categoria
                </label>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    id="newCategory"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="flex-1 px-3 py-2 border border-green-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="Nome da nova categoria"
                  />
                  <button
                    type="button"
                    onClick={handleAddCategory}
                    className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
                  >
                    Adicionar
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowNewCategory(false);
                      setNewCategory('');
                    }}
                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition-colors"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            )}

            {categories.length > 0 && (
              <div>
                <p className="text-sm text-gray-600 mb-2">Categorias existentes:</p>
                <div className="flex flex-wrap gap-2">
                  {categories.map(category => (
                    <span
                      key={category}
                      className={`px-3 py-1 rounded-full text-sm cursor-pointer transition-colors ${
                        formData.category === category
                          ? 'bg-primary-100 text-primary-800 border border-primary-300'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                      onClick={() => setFormData(prev => ({ ...prev, category }))}
                    >
                      {category}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Ações Especiais */}
        <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
          <h4 className="font-medium text-purple-900 mb-3 flex items-center">
            <Icon icon="mdi:content-copy" className="mr-2" />
            Gerar Variações de Tamanho
          </h4>
          <p className="text-sm text-purple-700 mb-3">
            Crie variações desta peça com diferentes tamanhos (PP, P, M, G, etc.)
          </p>
          <button
            type="button"
            onClick={() => setShowGenerateSizesModal(true)}
            className="bg-purple-600 text-white px-4 py-2 rounded-md hover:bg-purple-700 transition-colors flex items-center space-x-2"
          >
            <Icon icon="mdi:content-copy" />
            <span>Gerar Variações de Tamanho</span>
          </button>
        </div>

        {/* Informações da Peça */}
        <div className="bg-gray-50 rounded-lg p-4">
          <h4 className="font-medium text-gray-900 mb-2 flex items-center">
            <Icon icon="mdi:information" className="mr-2 text-primary-500" />
            Informações da Peça
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
            <div>
              <p><strong>ID:</strong> {clothingItem.id}</p>
              <p><strong>Criada em:</strong> {new Date(clothingItem.created_at).toLocaleDateString('pt-BR')}</p>
            </div>
            <div>
              <p><strong>Última atualização:</strong> {new Date(clothingItem.updated_at).toLocaleDateString('pt-BR')}</p>
              <p><strong>Status:</strong> {clothingItem.active ? 'Ativa' : 'Inativa'}</p>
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
            className="flex-1 bg-primary-600 text-white py-2 px-4 rounded-md hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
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
            onClick={() => navigate('/clothing-items')}
            className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-400 transition-colors flex items-center justify-center"
          >
            <Icon icon="mdi:cancel" className="mr-2" />
            Cancelar
          </button>
        </div>
      </form>

      {clothingItem && (
        <GenerateSizesModal
          isOpen={showGenerateSizesModal}
          onClose={() => setShowGenerateSizesModal(false)}
          onSuccess={() => {
            // Opcional: recarregar dados ou mostrar sucesso
            setShowGenerateSizesModal(false);
          }}
          clothingItem={clothingItem}
        />
      )}
    </div>
  );
}