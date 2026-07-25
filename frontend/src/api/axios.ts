import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

// Adjunta el token JWT guardado en localStorage a cada solicitud
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;
