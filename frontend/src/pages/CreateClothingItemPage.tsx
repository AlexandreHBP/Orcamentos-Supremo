import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon } from '@iconify/react';
import { clothingItemsApi, CreateClothingItemData } from '../services/api';

export function CreateClothingItemPage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [formData, setFormData] = useState<CreateClothingItemData>({
    name: '',
    description: '',
    price: 0,
    unit: 'un',
    category: '',
  });

  const [showNewCategory, setShowNewCategory] = useState(false);
  const [newCategory, setNewCategory] = useState('');
  const [generateSizes, setGenerateSizes] = useState(false);
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);

  const availableSizes = [
    'PP', 'P', 'M', 'G', 'GG', 'XG', 
    '2XG', '3XG', '4XG', '5XG', '6XG', '7XG', '8XG'
  ];

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const data = await clothingItemsApi.getCategories();
      setCategories(data);
    } catch (err) {
      console.error('Error fetching categories:', err);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'price' ? parseFloat(value) || 0 : value,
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

    try {
      setLoading(true);
      
      // Se marcou para gerar tamanhos e selecionou alguns
      if (generateSizes && selectedSizes.length > 0) {
        // Criar uma peça para cada tamanho selecionado
        const promises = selectedSizes.map(size => 
          clothingItemsApi.create({
            ...formData,
            name: `${formData.name.trim()} - ${size}`,
            description: formData.description?.trim() || undefined,
            category: formData.category?.trim() || undefined,
          })
        );
        
        await Promise.all(promises);
      } else {
        // Criar apenas a peça sem tamanho
        await clothingItemsApi.create({
          ...formData,
          name: formData.name.trim(),
          description: formData.description?.trim() || undefined,
          category: formData.category?.trim() || undefined,
        });
      }
      
      navigate('/clothing-items');
    } catch (err: any) {
      if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError('Erro ao criar peça de roupa. Verifique se a API está rodando.');
      }
      console.error('Error creating clothing item:', err);
    } finally {
      setLoading(false);
    }
  };

  const commonUnits = [
    'un', 'peça', 'par', 'conjunto', 'kit', 'metro', 'cm', 'm²', 
    'tamanho', 'grade', 'dúzia', 'pacote', 'caixa'
  ];

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Nova Peça de Roupa</h1>
        <p className="text-gray-600 mt-2">Cadastre uma nova peça de roupa no sistema</p>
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

        {/* Gerar Tamanhos */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Tamanhos</h3>
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="generateSizes"
                checked={generateSizes}
                onChange={(e) => {
                  setGenerateSizes(e.target.checked);
                  if (!e.target.checked) {
                    setSelectedSizes([]);
                  }
                }}
                className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
              />
              <label htmlFor="generateSizes" className="text-sm font-medium text-gray-700">
                Selecionar tamanhos desejados a serem criados
              </label>
            </div>

            {generateSizes && (
              <div className="p-4 border border-primary-200 rounded-lg bg-primary-50">
                <p className="text-sm text-primary-800 mb-3 font-medium">
                  Selecione os tamanhos que deseja criar:
                </p>
                <div className="mb-3 p-2 bg-yellow-50 border border-yellow-200 rounded">
                  <p className="text-xs text-yellow-800">
                    <Icon icon="mdi:alert" className="inline mr-1" />
                    <strong>Importante:</strong> Ao selecionar tamanhos, será criada uma peça individual para cada tamanho (Ex: "Camisa - P", "Camisa - M", etc.)
                  </p>
                </div>
                <div className="grid grid-cols-4 md:grid-cols-7 gap-2">
                  {availableSizes.map(size => (
                    <label
                      key={size}
                      className={`flex items-center justify-center p-2 border rounded-lg cursor-pointer transition-colors ${
                        selectedSizes.includes(size)
                          ? 'bg-primary-600 text-white border-primary-600'
                          : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      <input
                        type="checkbox"
                        value={size}
                        checked={selectedSizes.includes(size)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedSizes(prev => [...prev, size]);
                          } else {
                            setSelectedSizes(prev => prev.filter(s => s !== size));
                          }
                        }}
                        className="sr-only"
                      />
                      <span className="text-sm font-medium">{size}</span>
                    </label>
                  ))}
                </div>
                
                <div className="mt-3 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setSelectedSizes(availableSizes)}
                    className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                  >
                    Selecionar todos
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedSizes([])}
                    className="text-sm text-gray-600 hover:text-gray-700 font-medium"
                  >
                    Limpar seleção
                  </button>
                </div>

                {selectedSizes.length > 0 && (
                  <div className="mt-3 p-2 bg-white rounded border border-primary-300">
                    <p className="text-xs text-primary-700">
                      <Icon icon="mdi:information" className="inline mr-1" />
                      Serão criadas {selectedSizes.length} peça(s) com os tamanhos: {selectedSizes.join(', ')}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Exemplos de Uso */}
        <div className="bg-gray-50 rounded-lg p-4">
          <h4 className="font-medium text-gray-900 mb-2 flex items-center">
            <Icon icon="mdi:lightbulb" className="mr-2 text-yellow-500" />
            Exemplos de Peças
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
            <div>
              <p><strong>Camisa Social:</strong> R$ 89,90 por peça</p>
              <p><strong>Calça Jeans:</strong> R$ 120,00 por peça</p>
            </div>
            <div>
              <p><strong>Vestido Festa:</strong> R$ 250,00 por peça</p>
              <p><strong>Conjunto Esportivo:</strong> R$ 180,00 por conjunto</p>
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
                Criando...
              </>
            ) : (
              <>
                <Icon icon="mdi:content-save" className="mr-2" />
                Criar Peça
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
    </div>
  );
}