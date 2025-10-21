import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Icon } from '@iconify/react';
import { useAuth } from '../contexts/AuthContext';

export function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const isActive = (path: string) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { path: '/', label: 'Dashboard', icon: 'mdi:view-dashboard' },
    { path: '/budgets', label: 'Orçamentos', icon: 'mdi:file-document-multiple' },
    { path: '/clients', label: 'Clientes', icon: 'mdi:account-group' },
    { path: '/clothing-items', label: 'Peças de Roupa', icon: 'mdi:tshirt-crew' },
    { path: '/users', label: 'Usuários', icon: 'mdi:account' },
  ];

  return (
    <nav className="bg-secondary-900 text-white shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="text-xl font-bold flex items-center">
            <Icon icon="mdi:briefcase" className="mr-2 text-2xl text-primary-500" />
            Orçamentos Supremo Work
          </Link>
          
          <div className="flex items-center space-x-4">
            <div className="hidden md:flex space-x-1">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`px-3 py-2 rounded-md transition-colors flex items-center space-x-2 ${
                    isActive(item.path)
                      ? 'bg-primary-500 text-white'
                      : 'hover:bg-primary-600 hover:text-white'
                  }`}
                >
                  <Icon icon={item.icon} className="text-lg" />
                  <span>{item.label}</span>
                </Link>
              ))}
            </div>

            {user ? (
              <div className="flex items-center space-x-3">
                <span className="text-sm">Olá, {user.name}</span>
                <button
                  onClick={handleLogout}
                  className="px-3 py-2 rounded-md bg-red-600 hover:bg-red-700 transition-colors flex items-center space-x-2"
                >
                  <Icon icon="mdi:logout" className="text-lg" />
                  <span className="hidden md:inline">Sair</span>
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="px-3 py-2 rounded-md bg-primary-500 hover:bg-primary-600 transition-colors flex items-center space-x-2"
              >
                <Icon icon="mdi:login" className="text-lg" />
                <span className="hidden md:inline">Entrar</span>
              </Link>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button className="text-white hover:bg-primary-600 px-3 py-2 rounded-md">
              <Icon icon="mdi:menu" className="text-xl" />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}