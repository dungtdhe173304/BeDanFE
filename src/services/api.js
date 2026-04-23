import axios from 'axios';

const API_BASE_URL = 'http://localhost:5104';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authService = {
  register: async (data) => {
    const response = await api.post('/Auth/register', data);
    return response.data;
  },

  login: async (data) => {
    const response = await api.post('/Auth/login', data);
    if (response.data.success) {
      localStorage.setItem('token', response.data.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.data.user));
    }
    return response.data;
  },

  getMe: async () => {
    const response = await api.get('/Auth/me');
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },
};

export const examService = {
  getAll: async () => {
    const response = await api.get('/Exams');
    return response.data;
  },

  getMyExams: async () => {
    const response = await api.get('/Exams/my-exams');
    return response.data;
  },

  getDates: async () => {
    const response = await api.get('/Exams/dates');
    return response.data;
  },

  getByDate: async (date) => {
    const response = await api.get(`/Exams/by-date/${date}`);
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/Exams/${id}`);
    return response.data;
  },

  create: async (data) => {
    const response = await api.post('/Exams', data);
    return response.data;
  },

  update: async (id, data) => {
    const response = await api.put(`/Exams/${id}`, data);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/Exams/${id}`);
    return response.data;
  },

  getMyHistory: async () => {
    const response = await api.get('/Exams/history/me');
    return response.data;
  },

  getUserHistory: async (userId) => {
    const response = await api.get(`/Exams/history/${userId}`);
    return response.data;
  },

  getPending: async () => {
    const response = await api.get('/Exams/pending');
    return response.data;
  },

  approve: async (id, registrationStatusId) => {
    const response = await api.put(`/Exams/${id}/approve`, { registrationStatusId });
    return response.data;
  },

  complete: async (id, examCompletionStatusId) => {
    const response = await api.put(`/Exams/${id}/complete`, { examCompletionStatusId });
    return response.data;
  },

  getRegistrationStatuses: async () => {
    const response = await api.get('/Exams/statuses/registration');
    return response.data;
  },

  getCompletionStatuses: async () => {
    const response = await api.get('/Exams/statuses/completion');
    return response.data;
  },
};

export const userService = {
  getSupporters: async () => {
    const response = await api.get('/Users/supporters');
    return response.data;
  },
};

export default api;
