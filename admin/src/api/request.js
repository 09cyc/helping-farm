/*
 @FILE-DOC PC 端 HTTP 请求统一封装（axios 实例）
请求拦截：从 localStorage 取 hf_token，自动加 Authorization: Bearer <token>。
响应拦截：
  - code === 0 时直接返回 res.data，业务层拿到的就是干净数据；
  - code !== 0 用 ElMessage 弹出后端 message 并 reject；
  - HTTP 401 时清除 hf_token/hf_user 并跳转 #/login。
所有接口调用都走这个实例，保证错误处理口径与移动端一致。
*/
import axios from 'axios';
import { ElMessage } from 'element-plus';

const request = axios.create({ baseURL: '/api', timeout: 15000 });

request.interceptors.request.use((config) => {
  const token = localStorage.getItem('hf_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

request.interceptors.response.use(
  (response) => {
    const res = response.data;
    if (res.code !== 0) {
      ElMessage.error(res.message || '请求失败');
      return Promise.reject(new Error(res.message || '请求失败'));
    }
    return res.data;
  },
  (error) => {
    const status = error.response?.status;
    const msg = error.response?.data?.message || error.message || '网络异常';
    if (status === 401) {
      localStorage.removeItem('hf_token');
      localStorage.removeItem('hf_user');
      if (location.hash !== '#/login') location.hash = '#/login';
    }
    ElMessage.error(msg);
    return Promise.reject(error);
  }
);

export default request;
