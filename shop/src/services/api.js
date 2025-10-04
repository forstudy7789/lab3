import axios from 'axios';

const urlpi = 'http://localhost:3001/api';

const api = axios.create({
  baseURL: urlpi,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Интерцептор для обработки ошибок
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (userData) => api.post('/auth/register', userData),
  getProfile: () => api.get('/auth/profile'),
};

export const servicesAPI = {
  getAll: () => api.get('/services'),
  getById: (id) => api.get(`/services/${id}`),
};

export const cartAPI = {
  addToCart: (serviceId) => api.post('/cart/add', { serviceId }),
  getCart: () => api.get('/cart'),
  removeFromCart: (serviceId) => api.delete(`/cart/remove/${serviceId}`),
  updateCartItem: (serviceId, quantity) => api.put(`/cart/update/${serviceId}`, { quantity }),
  clearCart: () => api.delete('/cart/clear'),
};

export default api;