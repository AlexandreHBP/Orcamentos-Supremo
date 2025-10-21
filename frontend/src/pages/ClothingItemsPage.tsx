import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '@iconify/react';
import { clothingItemsApi, ClothingItem } from '../services/api';
import { ImportExcelModal } from '../components/ImportExcelModal';
import { GenerateSizesModal } from '../components/GenerateSizesModal';

export function ClothingItemsPage() {
  const [clothingItems, setClothingItems] = useState<ClothingItem[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('');
  const [activeFilter, setActiveFilter] = useState<boolean | undefined>(undefined);
  const [showImportModal, setShowImportModal] = useState(false);
  const [showGenerateSizesModal, setShowGenerateSizesModal] = useState(false);
  const [selectedItemForSizes, setSelectedItemForSizes] = useState<ClothingItem | null>(null);

  useEffect(() => {
    fetchData();
  }, [categoryFilter, activeFilter]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [clothingItemsData, categoriesData] = await Promise.all([
        clothingItemsApi.getAll(activeFilter, categoryFilter || undefined),
        clothingItemsApi.getCategories(),
      ]);
      setClothingItems(clothingItemsData);
      setCategories(categoriesData);
      setError(null);
    } catch (err) {
      setError('Erro ao carregar peças de roupa');
      console.error('Error fetching services:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (searchQuery.trim()) {
      try {
        setLoading(true);
        const data = await clothingItemsApi.search(searchQuery);
        setClothingItems(data);
      } catch (err) {
        setError('Erro ao buscar peças de roupa');
      } finally {
        setLoading(false);
      }
    } else {
      fetchData();
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Tem certeza que deseja deletar esta peça de roupa?')) {
      try {
        await clothingItemsApi.delete(id);
        setClothingItems(clothingItems.filter(item => item.id !== id));
      } catch (err) {
        alert('Erro ao deletar peça de roupa');
        console.error('Error deleting service:', err);
      }
    }
  };

  const handleGenerateSizes = (item: ClothingItem) => {
    setSelectedItemForSizes(item);
    setShowGenerateSizesModal(true);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const filteredClothingItems = clothingItems.filter(item =>
    item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.category?.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
        <h1 className="text-3xl font-bold text-gray-900">Peças de Roupa</h1>
        <div className="flex space-x-3">
          <button
            onClick={() => setShowImportModal(true)}
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
          >
            <Icon icon="mdi:file-excel" />
            <span>Importar Excel</span>
          </button>
          <Link
            to="/clothing-items/create"
            className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors flex items-center space-x-2"
          >
            <Icon icon="mdi:plus" />
            <span>Nova Peça</span>
          </Link>
        </div>
      </div>

      {/* Filtros e Busca */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Buscar por nome, descrição ou categoria..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <button
            onClick={handleSearch}
            className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors flex items-center space-x-2"
          >
            <Icon icon="mdi:magnify" />
            <span>Buscar</span>
          </button>
          
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="">Todas as Categorias</option>
            {categories.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
          
          <select
            value={activeFilter === undefined ? 'all' : activeFilter.toString()}
            onChange={(e) => {
              const value = e.target.value;
              setActiveFilter(value === 'all' ? undefined : value === 'true');
            }}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="all">Todos</option>
            <option value="true">Ativos</option>
            <option value="false">Inativos</option>
          </select>

          <button
            onClick={() => {
              setSearchQuery('');
              setCategoryFilter('');
              setActiveFilter(undefined);
            }}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition-colors"
          >
            Limpar
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Resumo por Categoria */}
      {categories.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Peças por Categoria</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {categories.map(category => {
              const categoryCount = clothingItems.filter(item => item.category === category && item.active).length;
              return (
                <div
                  key={category}
                  className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                    categoryFilter === category 
                      ? 'bg-primary-50 border-primary-300 text-primary-800'
                      : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                  }`}
                  onClick={() => setCategoryFilter(categoryFilter === category ? '' : category)}
                >
                  <p className="font-medium text-sm">{category}</p>
                  <p className="text-xs text-gray-600">{categoryCount} peças</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Lista de Serviços */}
      {filteredClothingItems.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <Icon icon="mdi:cog" className="mx-auto text-6xl text-gray-400 mb-4" />
          <p className="text-gray-600 mb-4">Nenhuma peça de roupa encontrada.</p>
          <Link
            to="/services/create"
            className="inline-block bg-primary-600 text-white px-4 py-2 rounded hover:bg-primary-700 transition-colors"
          >
            Cadastrar primeira peça
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredClothingItems.map((item) => (
            <div key={item.id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">{item.name}</h3>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        item.active
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {item.active ? 'Ativo' : 'Inativo'}
                    </span>
                  </div>
                  
                  {item.description && (
                    <p className="text-gray-600 text-sm mb-3 line-clamp-2">{item.description}</p>
                  )}
                  
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">Preço:</span>
                      <span className="text-lg font-bold text-green-600">
                        {formatCurrency(item.price)}
                      </span>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">Unidade:</span>
                      <span className="text-sm font-medium text-gray-900">{item.unit}</span>
                    </div>
                    
                    {item.category && (
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-500">Categoria:</span>
                        <span className="text-sm font-medium text-primary-600 bg-primary-50 px-2 py-1 rounded">
                          {item.category}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex justify-between items-center pt-4 border-t border-gray-200">
                <p className="text-xs text-gray-500">
                  Cadastrado em {new Date(item.created_at).toLocaleDateString('pt-BR')}
                </p>
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleGenerateSizes(item)}
                    className="text-purple-600 hover:text-purple-800 transition-colors p-1"
                    title="Gerar Variações de Tamanho"
                  >
                    <Icon icon="mdi:content-copy" className="text-lg" />
                  </button>
                  <Link
                    to={`/clothing-items/${item.id}/edit`}
                    className="text-primary-600 hover:text-primary-800 transition-colors p-1"
                    title="Editar"
                  >
                    <Icon icon="mdi:pencil" className="text-lg" />
                  </Link>
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="text-red-600 hover:text-red-800 transition-colors p-1"
                    title="Deletar"
                  >
                    <Icon icon="mdi:delete" className="text-lg" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="text-center text-gray-600">
        Total: {filteredClothingItems.length} peça{filteredClothingItems.length !== 1 ? 's' : ''}
      </div>

      <ImportExcelModal
        isOpen={showImportModal}
        onClose={() => setShowImportModal(false)}
        onSuccess={() => {
          fetchData(); // Recarregar a lista após importação bem-sucedida
          setShowImportModal(false);
        }}
      />

      {selectedItemForSizes && (
        <GenerateSizesModal
          isOpen={showGenerateSizesModal}
          onClose={() => {
            setShowGenerateSizesModal(false);
            setSelectedItemForSizes(null);
          }}
          onSuccess={() => {
            fetchData(); // Recarregar a lista após geração bem-sucedida
          }}
          clothingItem={selectedItemForSizes}
        />
      )}
    </div>
  );
}