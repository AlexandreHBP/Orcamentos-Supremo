import { useEffect, useState } from 'react';
import { UserCard } from '../components/UserCard';
import { usersApi, User } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

export function HomePage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const data = await usersApi.getAll();
      setUsers(data);
      setError(null);
    } catch (err) {
      setError('Erro ao carregar usuários. Verifique se a API está rodando.');
      console.error('Error fetching users:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Tem certeza que deseja deletar este usuário?')) {
      try {
        await usersApi.delete(id);
        setUsers(users.filter(user => user.id !== id));
      } catch (err) {
        alert('Erro ao deletar usuário');
        console.error('Error deleting user:', err);
      }
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Lista de Usuários</h1>
        <span className="text-gray-600">
          Total: {users.length} usuário{users.length !== 1 ? 's' : ''}
        </span>
      </div>

      {users.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <p className="text-gray-600 mb-4">Nenhum usuário cadastrado ainda.</p>
          <a
            href="/create"
            className="inline-block bg-primary-600 text-white px-4 py-2 rounded hover:bg-primary-700 transition-colors"
          >
            Cadastrar primeiro usuário
          </a>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {users.map((user) => (
            <UserCard
              key={user.id}
              id={user.id}
              name={user.name}
              email={user.email}
              createdAt={user.created_at}
              onDelete={handleDelete}
              canDelete={currentUser?.id === user.id}
            />
          ))}
        </div>
      )}
    </div>
  );
}