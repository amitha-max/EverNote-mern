import axios, { AxiosResponse } from 'axios';
import { 
  User, 
  Note, 
  Notebook, 
  Tag, 
  LoginRequest, 
  RegisterRequest, 
  AuthResponse,
  NoteFilters,
  NotebookFilters,
  TagFilters,
  PaginatedResponse,
  NoteFormData,
  NotebookFormData,
  TagFormData
} from '../types';

const API_BASE_URL = 'http://localhost:5001/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    console.log('API Request:', config.method?.toUpperCase(), config.url, config.data);
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    console.error('Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => {
    console.log('API Response:', response);
    return response;
  },
  (error) => {
    console.error('API Error:', error);
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (data: LoginRequest): Promise<AxiosResponse<AuthResponse>> =>
    api.post('/auth/login', data),
  
  register: (data: RegisterRequest): Promise<AxiosResponse<AuthResponse>> =>
    api.post('/auth/register', data),
  
  getMe: (): Promise<AxiosResponse<{ user: User }>> =>
    api.get('/auth/me'),
  
  updateProfile: (data: Partial<User>): Promise<AxiosResponse<{ user: User }>> =>
    api.put('/auth/profile', data),
  
  forgotPassword: (email: string): Promise<AxiosResponse<{ message: string }>> =>
    api.post('/auth/forgot-password', { email }),
  
  resetPassword: (token: string, password: string): Promise<AxiosResponse<{ message: string }>> =>
    api.post(`/auth/reset-password/${token}`, { password }),
  
  verifyEmail: (token: string): Promise<AxiosResponse<{ message: string }>> =>
    api.get(`/auth/verify-email/${token}`),
};

// Notes API
export const notesAPI = {
  getNotes: (filters?: NoteFilters & { page?: number; limit?: number }): Promise<AxiosResponse<PaginatedResponse<Note>>> =>
    api.get('/notes', { params: filters }),
  
  getNote: (id: string): Promise<AxiosResponse<{ note: Note }>> =>
    api.get(`/notes/${id}`),
  
  createNote: (data: NoteFormData): Promise<AxiosResponse<{ note: Note }>> =>
    api.post('/notes', data),
  
  updateNote: (id: string, data: Partial<NoteFormData>): Promise<AxiosResponse<{ note: Note }>> =>
    api.put(`/notes/${id}`, data),
  
  deleteNote: (id: string): Promise<AxiosResponse<{ message: string }>> =>
    api.delete(`/notes/${id}`),
  
  restoreNote: (id: string): Promise<AxiosResponse<{ message: string }>> =>
    api.post(`/notes/${id}/restore`),
  
  permanentDeleteNote: (id: string): Promise<AxiosResponse<{ message: string }>> =>
    api.delete(`/notes/${id}/permanent`),
  
  toggleArchiveNote: (id: string): Promise<AxiosResponse<{ message: string; isArchived: boolean }>> =>
    api.patch(`/notes/${id}/archive`),
  
  duplicateNote: (id: string): Promise<AxiosResponse<{ note: Note }>> =>
    api.post(`/notes/${id}/duplicate`),
  
  getNoteHistory: (id: string): Promise<AxiosResponse<{ history: Note['history'] }>> =>
    api.get(`/notes/${id}/history`),
};

// Notebooks API
export const notebooksAPI = {
  getNotebooks: (filters?: NotebookFilters): Promise<AxiosResponse<{ notebooks: Notebook[] }>> =>
    api.get('/notebooks', { params: filters }),
  
  getNotebook: (id: string): Promise<AxiosResponse<{ notebook: Notebook }>> =>
    api.get(`/notebooks/${id}`),
  
  createNotebook: (data: NotebookFormData): Promise<AxiosResponse<{ notebook: Notebook }>> =>
    api.post('/notebooks', data),
  
  updateNotebook: (id: string, data: Partial<NotebookFormData>): Promise<AxiosResponse<{ notebook: Notebook }>> =>
    api.put(`/notebooks/${id}`, data),
  
  deleteNotebook: (id: string): Promise<AxiosResponse<{ message: string }>> =>
    api.delete(`/notebooks/${id}`),
  
  toggleArchiveNotebook: (id: string): Promise<AxiosResponse<{ message: string; isArchived: boolean }>> =>
    api.patch(`/notebooks/${id}/archive`),
};

// Tags API
export const tagsAPI = {
  getTags: (filters?: TagFilters): Promise<AxiosResponse<{ tags: Tag[] }>> =>
    api.get('/tags', { params: filters }),
  
  getTag: (id: string): Promise<AxiosResponse<{ tag: Tag }>> =>
    api.get(`/tags/${id}`),
  
  createTag: (data: TagFormData): Promise<AxiosResponse<{ tag: Tag }>> =>
    api.post('/tags', data),
  
  updateTag: (id: string, data: Partial<TagFormData>): Promise<AxiosResponse<{ tag: Tag }>> =>
    api.put(`/tags/${id}`, data),
  
  deleteTag: (id: string): Promise<AxiosResponse<{ message: string }>> =>
    api.delete(`/tags/${id}`),
};

// Users API
export const usersAPI = {
  getStats: (): Promise<AxiosResponse<{ stats: any }>> =>
    api.get('/users/stats'),
};

// File upload API
export const uploadAPI = {
  uploadFile: (file: File, folder?: string): Promise<AxiosResponse<{ url: string; cloudinaryId: string }>> => {
    const formData = new FormData();
    formData.append('file', file);
    if (folder) formData.append('folder', folder);
    
    return api.post('/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  
  deleteFile: (cloudinaryId: string): Promise<AxiosResponse<{ message: string }>> =>
    api.delete(`/upload/${cloudinaryId}`),
};

export default api;