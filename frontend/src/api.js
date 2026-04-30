import axios from 'axios';

const api = axios.create({
  baseURL: '/api', // Vite proxy vai encaminhar para http://localhost:5000
  headers: { 'Content-Type': 'application/json' }
});

const TOKEN_KEY = 'authToken';

export const setToken = (token) => {
  if (token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    delete api.defaults.headers.common['Authorization'];
    localStorage.removeItem(TOKEN_KEY);
  }
};

export const getToken = () => localStorage.getItem(TOKEN_KEY);

export default api;
