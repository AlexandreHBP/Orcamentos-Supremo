import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Adiciona token JWT em todas as requisições
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interfaces
export interface User {
  id: string;
  name: string;
  email: string;
  created_at: string;
}

export interface Client {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  document?: string;
  address?: string;
  city?: string;
  state?: string;
  postal_code?: string;
  notes?: string;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ClothingItem {
  id: string;
  name: string;
  description?: string;
  price: number;
  unit: string;
  category?: string;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface BudgetItem {
  clothing_item_id?: string;
  description: string;
  quantity: number;
  unit_price: number;
  discount_percentage?: number;
}

export interface Budget {
  id: string;
  budget_number: string;
  client_id: string;
  status: 'draft' | 'sent' | 'approved' | 'rejected' | 'expired';
  valid_until?: string;
  discount_percentage: number;
  discount_amount: number;
  subtotal: number;
  total: number;
  notes?: string;
  payment_terms?: string;
  delivery_terms?: string;
  created_at: string;
  updated_at: string;
  clients?: Client;
  budget_items?: any[];
}

// DTOs
export interface CreateUserData {
  name: string;
  email: string;
}

export interface CreateClientData {
  name: string;
  email?: string;
  phone?: string;
  document?: string;
  address?: string;
  city?: string;
  state?: string;
  postal_code?: string;
  notes?: string;
}

export interface CreateClothingItemData {
  name: string;
  description?: string;
  price: number;
  unit?: string;
  category?: string;
}

export interface CreateBudgetData {
  client_id: string;
  valid_until?: string;
  discount_percentage?: number;
  discount_amount?: number;
  notes?: string;
  payment_terms?: string;
  delivery_terms?: string;
  items: BudgetItem[];
}

// APIs
export const usersApi = {
  getAll: async (): Promise<User[]> => {
    const response = await api.get('/users');
    return response.data;
  },
  getById: async (id: string): Promise<User> => {
    const response = await api.get(`/users/${id}`);
    return response.data;
  },
  create: async (data: CreateUserData): Promise<User> => {
    const response = await api.post('/users', data);
    return response.data;
  },
  update: async (id: string, data: Partial<CreateUserData>): Promise<User> => {
    const response = await api.patch(`/users/${id}`, data);
    return response.data;
  },
  delete: async (id: string): Promise<void> => {
    await api.delete(`/users/${id}`);
  },
};

export const clientsApi = {
  getAll: async (active?: boolean): Promise<Client[]> => {
    const params = active !== undefined ? { active } : {};
    const response = await api.get('/clients', { params });
    return response.data;
  },
  getById: async (id: string): Promise<Client> => {
    const response = await api.get(`/clients/${id}`);
    return response.data;
  },
  create: async (data: CreateClientData): Promise<Client> => {
    const response = await api.post('/clients', data);
    return response.data;
  },
  update: async (id: string, data: Partial<CreateClientData>): Promise<Client> => {
    const response = await api.patch(`/clients/${id}`, data);
    return response.data;
  },
  delete: async (id: string): Promise<void> => {
    await api.delete(`/clients/${id}`);
  },
  search: async (query: string): Promise<Client[]> => {
    const response = await api.get(`/clients/search?q=${encodeURIComponent(query)}`);
    return response.data;
  },
};

export const clothingItemsApi = {
  getAll: async (active?: boolean, category?: string): Promise<ClothingItem[]> => {
    const params: any = {};
    if (active !== undefined) params.active = active;
    if (category) params.category = category;
    const response = await api.get('/clothing-items', { params });
    return response.data;
  },
  getById: async (id: string): Promise<ClothingItem> => {
    const response = await api.get(`/clothing-items/${id}`);
    return response.data;
  },
  create: async (data: CreateClothingItemData): Promise<ClothingItem> => {
    const response = await api.post('/clothing-items', data);
    return response.data;
  },
  update: async (id: string, data: Partial<CreateClothingItemData>): Promise<ClothingItem> => {
    const response = await api.patch(`/clothing-items/${id}`, data);
    return response.data;
  },
  delete: async (id: string): Promise<void> => {
    await api.delete(`/clothing-items/${id}`);
  },
  search: async (query: string): Promise<ClothingItem[]> => {
    const response = await api.get(`/clothing-items/search?q=${encodeURIComponent(query)}`);
    return response.data;
  },
  getCategories: async (): Promise<string[]> => {
    const response = await api.get('/clothing-items/categories');
    return response.data;
  },
  importFromExcel: async (file: File): Promise<{
    imported: number;
    skipped: number;
    errors: string[];
    items: ClothingItem[];
  }> => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post('/clothing-items/import', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
  generateSizes: async (id: string, sizes: string[]): Promise<{
    generated: ClothingItem[];
    skipped: string[];
    errors: string[];
  }> => {
    const response = await api.post(`/clothing-items/${id}/generate-sizes`, { sizes });
    return response.data;
  },
};

export const budgetsApi = {
  getAll: async (status?: string): Promise<Budget[]> => {
    const params = status ? { status } : {};
    const response = await api.get('/budgets', { params });
    return response.data;
  },
  getById: async (id: string): Promise<Budget> => {
    const response = await api.get(`/budgets/${id}`);
    return response.data;
  },
  create: async (data: CreateBudgetData): Promise<Budget> => {
    const response = await api.post('/budgets', data);
    return response.data;
  },
  update: async (id: string, data: Partial<CreateBudgetData>): Promise<Budget> => {
    const response = await api.patch(`/budgets/${id}`, data);
    return response.data;
  },
  updateStatus: async (id: string, status: string): Promise<Budget> => {
    const response = await api.patch(`/budgets/${id}/status`, { status });
    return response.data;
  },
  delete: async (id: string): Promise<void> => {
    await api.delete(`/budgets/${id}`);
  },
  duplicate: async (id: string): Promise<Budget> => {
    const response = await api.post(`/budgets/${id}/duplicate`);
    return response.data;
  },
  getStatistics: async (): Promise<any> => {
    const response = await api.get('/budgets/statistics');
    return response.data;
  },
  sendEmail: async (id: string, email?: string): Promise<{
    success: boolean;
    message: string;
    sentTo: string;
  }> => {
    const response = await api.post(`/budgets/${id}/send-email`, { email });
    return response.data;
  },
};

export default api;