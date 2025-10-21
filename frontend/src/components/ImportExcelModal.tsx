import { useState, useRef } from 'react';
import { Icon } from '@iconify/react';
import { clothingItemsApi } from '../services/api';

interface ImportResult {
  imported: number;
  skipped: number;
  errors: string[];
}

interface ImportExcelModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function ImportExcelModal({ isOpen, onClose, onSuccess }: ImportExcelModalProps) {
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [result, setResult] = useState<ImportResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileSelect = (file: File) => {
    if (file && (file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' || file.type === 'application/vnd.ms-excel')) {
      uploadFile(file);
    } else {
      alert('Por favor, selecione um arquivo Excel (.xlsx ou .xls)');
    }
  };

  const uploadFile = async (file: File) => {
    try {
      setUploading(true);
      setResult(null);
      
      const response = await clothingItemsApi.importFromExcel(file);
      setResult(response);
      
      if (response.imported > 0) {
        onSuccess();
      }
    } catch (error: any) {
      alert(`Erro ao importar arquivo: ${error.response?.data?.message || error.message}`);
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    
    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleClose = () => {
    setResult(null);
    setUploading(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900">Importar Peças do Excel</h2>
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
              <div className="mb-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Formato da Planilha</h3>
                <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                  <p className="text-sm text-purple-800 mb-3">
                    <Icon icon="mdi:auto-fix" className="inline mr-1" />
                    <strong>Detecção Automática!</strong> Apenas descreva as peças que o sistema faz o resto.
                  </p>
                  <p className="text-sm text-purple-800 mb-2">
                    <strong>Campo obrigatório:</strong>
                  </p>
                  <ul className="text-sm text-purple-700 space-y-1 ml-4">
                    <li>• <strong>Descrição/Description/Nome/Item:</strong> Nome ou descrição da peça</li>
                  </ul>
                  <p className="text-sm text-purple-800 mt-3 mb-2">
                    <strong>Campo opcional:</strong>
                  </p>
                  <ul className="text-sm text-purple-700 space-y-1 ml-4">
                    <li>• <strong>Preço/Price/Valor:</strong> Se não informado, fica R$ 0,00</li>
                  </ul>
                  <div className="mt-3 p-3 bg-white rounded border border-purple-300">
                    <p className="text-xs text-purple-800 mb-2">
                      <Icon icon="mdi:information" className="inline mr-1" />
                      <strong>Como funciona:</strong>
                    </p>
                    <ul className="text-xs text-purple-700 space-y-1">
                      <li>• O sistema detecta automaticamente o tipo de peça</li>
                      <li>• Cria a peça com preço R$ 0,00 (se não informado)</li>
                      <li>• Todos os outros campos ficam em branco</li>
                      <li>• Você edita preços e detalhes depois na interface</li>
                    </ul>
                  </div>
                  <div className="mt-3 p-2 bg-purple-100 rounded">
                    <p className="text-xs text-purple-800">
                      <strong>Exemplos:</strong>
                    </p>
                    <ul className="text-xs text-purple-700 mt-1 space-y-1">
                      <li>• "TEGMA-123 Camisa social masculina" → criará "Camisa social masculina"</li>
                      <li>• "ABC-CAPA Calça jeans feminina azul" → criará "Calça jeans feminina"</li>
                      <li>• "XYZ-456 Malha social preta" → criará "Malha social"</li>
                      <li>• "BRAND-789 Blazer masculino" → criará "Blazer masculino"</li>
                    </ul>
                    <p className="text-xs text-purple-600 mt-2 italic">
                      ✨ O sistema remove códigos e marcas automaticamente!
                    </p>
                  </div>
                </div>
              </div>

              <div
                className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                  dragActive
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
              >
                {uploading ? (
                  <div className="flex flex-col items-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mb-4"></div>
                    <p className="text-gray-600">Processando planilha...</p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center">
                    <Icon icon="mdi:file-excel" className="text-6xl text-green-500 mb-4" />
                    <p className="text-lg font-medium text-gray-900 mb-2">
                      Arraste e solte seu arquivo Excel aqui
                    </p>
                    <p className="text-gray-600 mb-4">ou</p>
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="bg-primary-600 text-white px-6 py-2 rounded-md hover:bg-primary-700 transition-colors"
                    >
                      Escolher Arquivo
                    </button>
                    <p className="text-sm text-gray-500 mt-2">
                      Formatos suportados: .xlsx, .xls
                    </p>
                  </div>
                )}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls"
                onChange={handleFileInputChange}
                className="hidden"
              />
            </>
          )}

          {result && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-green-50 p-4 rounded-lg text-center">
                  <Icon icon="mdi:check-circle" className="text-3xl text-green-600 mx-auto mb-2" />
                  <p className="text-sm text-green-800 font-medium">Importadas</p>
                  <p className="text-2xl font-bold text-green-900">{result.imported}</p>
                </div>
                
                <div className="bg-yellow-50 p-4 rounded-lg text-center">
                  <Icon icon="mdi:alert-circle" className="text-3xl text-yellow-600 mx-auto mb-2" />
                  <p className="text-sm text-yellow-800 font-medium">Ignoradas</p>
                  <p className="text-2xl font-bold text-yellow-900">{result.skipped}</p>
                </div>
                
                <div className="bg-gray-50 p-4 rounded-lg text-center">
                  <Icon icon="mdi:file-document" className="text-3xl text-gray-600 mx-auto mb-2" />
                  <p className="text-sm text-gray-800 font-medium">Total</p>
                  <p className="text-2xl font-bold text-gray-900">{result.imported + result.skipped}</p>
                </div>
              </div>

              {result.errors.length > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <h4 className="font-medium text-red-900 mb-2 flex items-center">
                    <Icon icon="mdi:alert" className="mr-2" />
                    Erros Encontrados ({result.errors.length})
                  </h4>
                  <div className="max-h-40 overflow-y-auto">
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
                  Importar Outra Planilha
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