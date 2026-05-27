const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export interface Category {
  id: string;
  name: string;
  createdAt: string;
  _count?: {
    menuItems: number;
  };
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: string; // Decimal returned as string
  imageUrl: string | null;
  available: boolean;
  categoryId: string;
  category?: Category;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  accessToken: string;
  user: {
    id: string;
    email: string;
  };
}

// Helper to get token from localStorage
const getAuthToken = (): string | null => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('bbq_admin_token');
  }
  return null;
};

// Generic fetch wrapper
async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const headers = new Headers(options.headers || {});

  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  // Set Content-Type to JSON unless we are uploading files (which use FormData)
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `Request failed with status ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export const api = {
  // Base URL exporter
  baseUrl: API_BASE_URL,

  // Auth
  async login(credentials: { email: string; passwordHash?: string; password?: string }): Promise<AuthResponse> {
    const body = {
      email: credentials.email,
      password: credentials.password || credentials.passwordHash,
    };
    return request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },

  async verifySession(): Promise<{ id: string; email: string }> {
    return request<{ id: string; email: string }>('/auth/me');
  },

  // Categories
  async getCategories(): Promise<Category[]> {
    return request<Category[]>('/categories');
  },

  async createCategory(name: string): Promise<Category> {
    return request<Category>('/categories', {
      method: 'POST',
      body: JSON.stringify({ name }),
    });
  },

  async updateCategory(id: string, name: string): Promise<Category> {
    return request<Category>(`/categories/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ name }),
    });
  },

  async deleteCategory(id: string): Promise<Category> {
    return request<Category>(`/categories/${id}`, {
      method: 'DELETE',
    });
  },

  // Menu Items
  async getMenuItems(params?: { categoryId?: string; search?: string; availableOnly?: boolean }): Promise<MenuItem[]> {
    const query = new URLSearchParams();
    if (params?.categoryId) query.set('categoryId', params.categoryId);
    if (params?.search) query.set('search', params.search);
    if (params?.availableOnly) query.set('available', 'true');

    const queryString = query.toString() ? `?${query.toString()}` : '';
    return request<MenuItem[]>(`/menu-items${queryString}`);
  },

  async getMenuItem(id: string): Promise<MenuItem> {
    return request<MenuItem>(`/menu-items/${id}`);
  },

  async createMenuItem(data: Omit<Partial<MenuItem>, 'id' | 'createdAt' | 'updatedAt'>): Promise<MenuItem> {
    return request<MenuItem>('/menu-items', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async updateMenuItem(id: string, data: Omit<Partial<MenuItem>, 'id' | 'createdAt' | 'updatedAt'>): Promise<MenuItem> {
    return request<MenuItem>(`/menu-items/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  async deleteMenuItem(id: string): Promise<MenuItem> {
    return request<MenuItem>(`/menu-items/${id}`, {
      method: 'DELETE',
    });
  },

  // File Upload
  async uploadImage(file: File): Promise<{ url: string }> {
    const formData = new FormData();
    formData.append('file', file);

    return request<{ url: string }>('/uploads', {
      method: 'POST',
      body: formData,
    });
  },
};
