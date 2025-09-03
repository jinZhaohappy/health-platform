import axios from 'axios';
import { store } from '../store';
import { logout, setUser } from '../store/slices/userSlice';
import { refreshToken } from './auth';

const BASE_URL = 'http://localhost:3000';

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器 - 自动添加 token
axiosInstance.interceptors.request.use(
  (config) => {
    console.log('🔍 Axios请求拦截器:', {
      url: config.url,
      method: config.method,
      baseURL: config.baseURL,
      fullURL: `${config.baseURL}${config.url}`,
      hasToken: !!localStorage.getItem('token'),
      headers: config.headers
    });
    
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    console.error('❌ Axios请求拦截器错误:', error);
    return Promise.reject(error);
  }
);

// 响应拦截器 - 暂时禁用所有自动处理
axiosInstance.interceptors.response.use(
  (response) => {
    console.log('✅ Axios响应拦截器:', {
      status: response.status,
      statusText: response.statusText,
      url: response.config.url,
      method: response.config.method,
      data: response.data
    });
    return response;
  },
  async (error) => {
    console.error('❌ Axios响应拦截器错误:', {
      status: error.response?.status,
      statusText: error.response?.statusText,
      url: error.config?.url,
      method: error.config?.method,
      data: error.response?.data,
      message: error.message
    });
    
    // 暂时禁用所有自动处理，让错误正常传播
    console.log('⚠️ 暂时禁用自动错误处理，让错误正常传播');
    
    return Promise.reject(error);
  }
);

export default axiosInstance;
