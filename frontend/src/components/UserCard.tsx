import { Icon } from '@iconify/react';

interface UserCardProps {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  onDelete?: (id: string) => void;
  canDelete?: boolean;
}

export function UserCard({ id, name, email, createdAt, onDelete, canDelete = false }: UserCardProps) {
  const formattedDate = new Date(createdAt).toLocaleDateString('pt-BR');

  return (
    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
      <div className="flex justify-between items-start">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900">{name}</h3>
          <p className="text-gray-600 mt-1">{email}</p>
          <p className="text-sm text-gray-400 mt-2">
            Cadastrado em: {formattedDate}
          </p>
        </div>
        {onDelete && canDelete && (
          <button
            onClick={() => onDelete(id)}
            className="ml-4 text-red-600 hover:text-red-800 transition-colors p-1"
            aria-label="Deletar usuário"
          >
            <Icon icon="mdi:delete" className="text-lg" />
          </button>
        )}
      </div>
    </div>
  );
}