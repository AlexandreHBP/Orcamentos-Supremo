import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Navbar } from './components/Navbar';
import { Dashboard } from './pages/Dashboard';
import { HomePage } from './pages/HomePage';
import { CreateUserPage } from './pages/CreateUserPage';
import { ClientsPage } from './pages/ClientsPage';
import { CreateClientPage } from './pages/CreateClientPage';
import { EditClientPage } from './pages/EditClientPage';
import { ClothingItemsPage } from './pages/ClothingItemsPage';
import { CreateClothingItemPage } from './pages/CreateClothingItemPage';
import { EditClothingItemPage } from './pages/EditClothingItemPage';
import { BudgetsPage } from './pages/BudgetsPage';
import { CreateBudgetPage } from './pages/CreateBudgetPage';
import { EditBudgetPage } from './pages/EditBudgetPage';
import { BudgetDetailsPage } from './pages/BudgetDetailsPage';
import { LoginPage } from './pages/LoginPage';

function AppContent() {
  const { isAuthenticated } = useAuth();
  
  return (
    <div className="min-h-screen bg-gray-100">
      {isAuthenticated && <Navbar />}
      <main className="container mx-auto px-4 py-8">
        <Routes>
              {/* Rotas públicas */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/users/create" element={<CreateUserPage />} />
              
              {/* Rotas protegidas */}
              <Route path="/" element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } />
              
              {/* Usuários */}
              <Route path="/users" element={
                <ProtectedRoute>
                  <HomePage />
                </ProtectedRoute>
              } />
              
              {/* Clientes */}
              <Route path="/clients" element={
                <ProtectedRoute>
                  <ClientsPage />
                </ProtectedRoute>
              } />
              <Route path="/clients/create" element={
                <ProtectedRoute>
                  <CreateClientPage />
                </ProtectedRoute>
              } />
              <Route path="/clients/:id/edit" element={
                <ProtectedRoute>
                  <EditClientPage />
                </ProtectedRoute>
              } />
              
              {/* Peças de Roupa */}
              <Route path="/clothing-items" element={
                <ProtectedRoute>
                  <ClothingItemsPage />
                </ProtectedRoute>
              } />
              <Route path="/clothing-items/create" element={
                <ProtectedRoute>
                  <CreateClothingItemPage />
                </ProtectedRoute>
              } />
              <Route path="/clothing-items/:id/edit" element={
                <ProtectedRoute>
                  <EditClothingItemPage />
                </ProtectedRoute>
              } />
              
              {/* Orçamentos */}
              <Route path="/budgets" element={
                <ProtectedRoute>
                  <BudgetsPage />
                </ProtectedRoute>
              } />
              <Route path="/budgets/create" element={
                <ProtectedRoute>
                  <CreateBudgetPage />
                </ProtectedRoute>
              } />
              <Route path="/budgets/:id" element={
                <ProtectedRoute>
                  <BudgetDetailsPage />
                </ProtectedRoute>
              } />
              <Route path="/budgets/:id/edit" element={
                <ProtectedRoute>
                  <EditBudgetPage />
                </ProtectedRoute>
              } />
              
              {/* Rota legacy para compatibilidade */}
              <Route path="/create" element={
                <ProtectedRoute>
                  <CreateUserPage />
                </ProtectedRoute>
              } />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;