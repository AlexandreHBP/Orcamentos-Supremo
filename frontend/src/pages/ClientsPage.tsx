import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '@iconify/react';
import { clientsApi, Client } from '../services/api';

export function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<boolean | undefined>(undefined);

  useEffect(() => {
    fetchClients();
  }, [activeFilter]);

  const fetchClients = async () => {
    try {
      setLoading(true);
      const data = await clientsApi.getAll(activeFilter);
      setClients(data);
      setError(null);
    } catch (err) {
      setError('Erro ao carregar clientes');
      console.error('Error fetching clients:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (searchQuery.trim()) {
      try {
        setLoading(true);
        const data = await clientsApi.search(searchQuery);
        setClients(data);
      } catch (err) {
        setError('Erro ao buscar clientes');
      } finally {
        setLoading(false);
      }
    } else {
      fetchClients();
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Tem certeza que deseja deletar este cliente?')) {
      try {
        await clientsApi.delete(id);
        setClients(clients.filter(client => client.id !== id));
      } catch (err) {
        alert('Erro ao deletar cliente');
        console.error('Error deleting client:', err);
      }
    }
  };

  const filteredClients = clients.filter(client =>
    client.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    client.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    client.document?.includes(searchQuery)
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
        <h1 className="text-3xl font-bold text-gray-900">Clientes</h1>
        <Link
          to="/clients/create"
          className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors"
        >
          + Novo Cliente
        </Link>
      </div>

      {/* Filtros e Busca */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Buscar por nome, email ou documento..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <button
            onClick={handleSearch}
            className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors"
          >
            Buscar
          </button>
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
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Lista de Clientes */}
      {filteredClients.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <p className="text-gray-600 mb-4">Nenhum cliente encontrado.</p>
          <Link
            to="/clients/create"
            className="inline-block bg-primary-600 text-white px-4 py-2 rounded hover:bg-primary-700 transition-colors"
          >
            Cadastrar primeiro cliente
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredClients.map((client) => (
            <div key={client.id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900">{client.name}</h3>
                  <div className="mt-2 space-y-1">
                    {client.email && (
                      <p className="text-sm text-gray-600 flex items-center">
                        <Icon icon="mdi:email" className="mr-2 text-gray-400" />
                        {client.email}
                      </p>
                    )}
                    {client.phone && (
                      <p className="text-sm text-gray-600 flex items-center">
                        <Icon icon="mdi:phone" className="mr-2 text-gray-400" />
                        {client.phone}
                      </p>
                    )}
                    {client.document && (
                      <p className="text-sm text-gray-600 flex items-center">
                        <Icon icon="mdi:card-account-details" className="mr-2 text-gray-400" />
                        {client.document}
                      </p>
                    )}
                    {client.city && client.state && (
                      <p className="text-sm text-gray-600 flex items-center">
                        <Icon icon="mdi:map-marker" className="mr-2 text-gray-400" />
                        {client.city}, {client.state}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex flex-col space-y-2">
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${
                      client.active
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {client.active ? 'Ativo' : 'Inativo'}
                  </span>
                </div>
              </div>

              <div className="flex justify-between items-center pt-4 border-t border-gray-200">
                <p className="text-xs text-gray-500">
                  Cadastrado em {new Date(client.created_at).toLocaleDateString('pt-BR')}
                </p>
                <div className="flex space-x-2">
                  <Link
                    to={`/clients/${client.id}/edit`}
                    className="text-primary-600 hover:text-primary-800 transition-colors p-1"
                    title="Editar"
                  >
                    <Icon icon="mdi:pencil" className="text-lg" />
                  </Link>
                  <button
                    onClick={() => handleDelete(client.id)}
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
        Total: {filteredClients.length} cliente{filteredClients.length !== 1 ? 's' : ''}
      </div>
    </div>
  );
}