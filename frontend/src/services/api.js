import axios from 'axios';

const API_URL = 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add a request interceptor to include JWT token
api.interceptors.request.use(
  (config) => {
    try {
      const user = JSON.parse(localStorage.getItem('user'));
      if (user && user.token) {
        config.headers['Authorization'] = 'Bearer ' + user.token;
      }
    } catch {
      localStorage.removeItem('user');
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle expired or invalid JWT tokens globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = error.config?.url || '';
    const isAuthEndpoint = requestUrl.includes('/auth/signin') || requestUrl.includes('/auth/signup');
    if (error.response?.status === 401 && !isAuthEndpoint) {
      localStorage.removeItem('user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const authService = {
  login: (username, password) => api.post('/auth/signin', { username, password }),
  register: (username, email, password) => api.post('/auth/signup', { username, email, password }),
  logout: () => localStorage.removeItem('user'),
};

export const ideaService = {
  submit: (idea) => api.post('/ideas/submit', idea),
  revalidate: (id, idea) => api.put(`/ideas/${id}/revalidate`, idea),
  getHistory: () => api.get('/ideas/history'),
  getAllAnalyses: () => api.get('/ideas/analyses'),
  getAnalysis: (id) => api.get(`/ideas/${id}/analysis`),
  generatePitchDeck: (id, refresh = false) => api.post(`/ideas/${id}/pitch-deck?refresh=${refresh}`),
  deleteIdea: (id) => api.delete(`/ideas/${id}`),
  getStats: () => api.get('/ideas/stats'),
};

export const chatService = {
  sendMessage: (content, ideaId = null) => api.post('/chat/send', ideaId ? { content, ideaId } : { content }),
  getHistory: () => api.get('/chat/history'),
  clearHistory: () => api.delete('/chat/history'),
};

export const profileService = {
  getProfile: () => api.get('/profile'),
  updateProfile: (data) => api.put('/profile', data),
};

export default api;
