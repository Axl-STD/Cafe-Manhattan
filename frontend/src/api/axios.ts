import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

// Adjunta el token JWT guardado en localStorage a cada solicitud
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Interceptor global para limpiar la sesión si el token expira o es inválido
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Token inválido o expirado -> forzar cierre de sesión
      localStorage.removeItem('token');
      localStorage.removeItem('usuario');
      window.location.href = '/admin/login';
    }
    return Promise.reject(error);
  }
);

export default api;
