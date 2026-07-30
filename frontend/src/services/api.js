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
    const user = JSON.parse(localStorage.getItem('user'));
    if (user && user.token) {
      config.headers['Authorization'] = 'Bearer ' + user.token;
    }
    return config;
  },
  (error) => {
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
  getHistory: () => api.get('/ideas/history'),
  getAnalysis: (id) => api.get(`/ideas/${id}/analysis`),
  getStats: () => api.get('/ideas/stats'),
};

export const chatService = {
  sendMessage: (content) => api.post('/chat/send', { content }),
  getHistory: () => api.get('/chat/history'),
};

export default api;
