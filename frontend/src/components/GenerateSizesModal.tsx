import { useState } from 'react';
import { Icon } from '@iconify/react';
import { clothingItemsApi, ClothingItem } from '../services/api';

interface GenerateSizesResult {
  generated: ClothingItem[];
  skipped: string[];
  errors: string[];
}

interface GenerateSizesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  clothingItem: ClothingItem;
}

const PREDEFINED_SIZES = [
  'PP', 'P', 'M', 'G', 'GG', 'XG', '2XG', '3XG', '4XG', '5XG', '6XG', '7XG', '8XG'
];

export function GenerateSizesModal({ isOpen, onClose, onSuccess, clothingItem }: GenerateSizesModalProps) {
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [customSize, setCustomSize] = useState('');
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState<GenerateSizesResult | null>(null);

  if (!isOpen) return null;

  const handleSizeToggle = (size: string) => {
    setSelectedSizes(prev => 
      prev.includes(size) 
        ? prev.filter(s => s !== size)
        : [...prev, size]
    );
  };

  const handleAddCustomSize = () => {
    const trimmedSize = customSize.trim().toUpperCase();
    if (trimmedSize && !selectedSizes.includes(trimmedSize)) {
      setSelectedSizes(prev => [...prev, trimmedSize]);
      setCustomSize('');
    }
  };

  const handleGenerate = async () => {
    if (selectedSizes.length === 0) {
      alert('Selecione pelo menos um tamanho');
      return;
    }

    try {
      setGenerating(true);
      setResult(null);
      
      const response = await clothingItemsApi.generateSizes(clothingItem.id, selectedSizes);
      setResult(response);
      
      if (response.generated.length > 0) {
        onSuccess();
      }
    } catch (error: any) {
      alert(`Erro ao gerar variações: ${error.response?.data?.message || error.message}`);
    } finally {
      setGenerating(false);
    }
  };

  const handleClose = () => {
    setResult(null);
    setSelectedSizes([]);
    setCustomSize('');
    setGenerating(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900">Gerar Variações de Tamanho</h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <Icon icon="mdi:close" className="text-2xl" />
          </button>
        </div>

        <div className="p-6">
          {!result && (
            <>
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Peça Original</h3>
                <div className="bg-primary-50 p-4 rounded-lg border border-primary-200">
                  <p className="font-medium text-primary-900">{clothingItem.name}</p>
                  {clothingItem.description && (
                    <p className="text-sm text-primary-700 mt-1">{clothingItem.description}</p>
                  )}
                  <p className="text-sm text-primary-600 mt-1">
                    Preço: R$ {clothingItem.price.toFixed(2)} • Unidade: {clothingItem.unit}
                  </p>
                </div>
              </div>

              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Selecionar Tamanhos</h3>
                
                <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2 mb-4">
                  {PREDEFINED_SIZES.map(size => (
                    <button
                      key={size}
                      onClick={() => handleSizeToggle(size)}
                      className={`px-3 py-2 text-sm rounded-md border transition-colors ${
                        selectedSizes.includes(size)
                          ? 'bg-primary-600 text-white border-primary-600'
                          : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={customSize}
                    onChange={(e) => setCustomSize(e.target.value)}
                    placeholder="Tamanho personalizado"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                    onKeyPress={(e) => e.key === 'Enter' && handleAddCustomSize()}
                  />
                  <button
                    onClick={handleAddCustomSize}
                    className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
                  >
                    Adicionar
                  </button>
                </div>
              </div>

              {selectedSizes.length > 0 && (
                <div className="mb-6">
                  <h4 className="font-medium text-gray-900 mb-2">Tamanhos Selecionados ({selectedSizes.length})</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedSizes.map(size => (
                      <span
                        key={size}
                        className="inline-flex items-center px-3 py-1 bg-primary-100 text-primary-800 rounded-full text-sm"
                      >
                        {size}
                        <button
                          onClick={() => handleSizeToggle(size)}
                          className="ml-2 text-primary-600 hover:text-primary-800"
                        >
                          <Icon icon="mdi:close" className="text-sm" />
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                    <p className="text-sm text-green-800">
                      <Icon icon="mdi:information" className="inline mr-1" />
                      <strong>Serão criadas {selectedSizes.length} variações:</strong>
                    </p>
                    <ul className="text-sm text-green-700 mt-1 space-y-1">
                      {selectedSizes.map(size => (
                        <li key={size}>• {clothingItem.name} {size}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              <div className="flex gap-3">
                <button
                  onClick={handleGenerate}
                  disabled={selectedSizes.length === 0 || generating}
                  className="flex-1 bg-primary-600 text-white py-3 px-4 rounded-md hover:bg-primary-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
                >
                  {generating ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Gerando Variações...
                    </>
                  ) : (
                    <>
                      <Icon icon="mdi:content-copy" className="mr-2" />
                      Gerar Variações ({selectedSizes.length})
                    </>
                  )}
                </button>
                <button
                  onClick={handleClose}
                  className="bg-gray-300 text-gray-700 py-3 px-6 rounded-md hover:bg-gray-400 transition-colors"
                >
                  Cancelar
                </button>
              </div>
            </>
          )}

          {result && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-green-50 p-4 rounded-lg text-center">
                  <Icon icon="mdi:check-circle" className="text-3xl text-green-600 mx-auto mb-2" />
                  <p className="text-sm text-green-800 font-medium">Criadas</p>
                  <p className="text-2xl font-bold text-green-900">{result.generated.length}</p>
                </div>
                
                <div className="bg-yellow-50 p-4 rounded-lg text-center">
                  <Icon icon="mdi:alert-circle" className="text-3xl text-yellow-600 mx-auto mb-2" />
                  <p className="text-sm text-yellow-800 font-medium">Ignoradas</p>
                  <p className="text-2xl font-bold text-yellow-900">{result.skipped.length}</p>
                </div>
                
                <div className="bg-gray-50 p-4 rounded-lg text-center">
                  <Icon icon="mdi:format-list-numbered" className="text-3xl text-gray-600 mx-auto mb-2" />
                  <p className="text-sm text-gray-800 font-medium">Total</p>
                  <p className="text-2xl font-bold text-gray-900">{selectedSizes.length}</p>
                </div>
              </div>

              {result.generated.length > 0 && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <h4 className="font-medium text-green-900 mb-2 flex items-center">
                    <Icon icon="mdi:check" className="mr-2" />
                    Variações Criadas ({result.generated.length})
                  </h4>
                  <div className="max-h-32 overflow-y-auto">
                    <ul className="text-sm text-green-800 space-y-1">
                      {result.generated.map((item, index) => (
                        <li key={index} className="flex items-start">
                          <span className="text-green-500 mr-2">•</span>
                          {item.name}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {result.skipped.length > 0 && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <h4 className="font-medium text-yellow-900 mb-2 flex items-center">
                    <Icon icon="mdi:alert" className="mr-2" />
                    Variações Ignoradas ({result.skipped.length})
                  </h4>
                  <div className="max-h-32 overflow-y-auto">
                    <ul className="text-sm text-yellow-800 space-y-1">
                      {result.skipped.map((item, index) => (
                        <li key={index} className="flex items-start">
                          <span className="text-yellow-500 mr-2">•</span>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {result.errors.length > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <h4 className="font-medium text-red-900 mb-2 flex items-center">
                    <Icon icon="mdi:alert" className="mr-2" />
                    Erros Encontrados ({result.errors.length})
                  </h4>
                  <div className="max-h-32 overflow-y-auto">
                    <ul className="text-sm text-red-800 space-y-1">
                      {result.errors.map((error, index) => (
                        <li key={index} className="flex items-start">
                          <span className="text-red-500 mr-2">•</span>
                          {error}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => setResult(null)}
                  className="flex-1 bg-primary-600 text-white py-2 px-4 rounded-md hover:bg-primary-700 transition-colors"
                >
                  Gerar Mais Variações
                </button>
                <button
                  onClick={handleClose}
                  className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-400 transition-colors"
                >
                  Fechar
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}