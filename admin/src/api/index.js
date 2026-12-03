/*
 @FILE-DOC PC 端接口清单（集中封装所有后端 API）
按模块分组：auth（登录/资料）、stats（概览）、categories、products、orders、materials、banners、users。
每个方法对应 server/src/routes/index.js 中的一个路由；业务页面只调 api.xxx()，不直接写 axios。
*/
import request from './request';

export const api = {
  login: (data) => request.post('/auth/login', data),
  profile: () => request.get('/auth/profile'),
  overview: () => request.get('/stats/overview'),
  categories: () => request.get('/categories'),
  createCategory: (data) => request.post('/categories', data),
  updateCategory: (id, data) => request.put(`/categories/${id}`, data),
  deleteCategory: (id) => request.delete(`/categories/${id}`),
  products: (params) => request.get('/products', { params }),
  product: (id) => request.get(`/products/${id}`),
  createProduct: (data) => request.post('/products', data),
  updateProduct: (id, data) => request.put(`/products/${id}`, data),
  deleteProduct: (id) => request.delete(`/products/${id}`),
  orders: (params) => request.get('/orders', { params }),
  order: (id) => request.get(`/orders/${id}`),
  updateOrderStatus: (id, status) => request.put(`/orders/${id}/status`, { status }),
  materials: () => request.get('/materials'),
  createMaterial: (data) => request.post('/materials', data),
  deleteMaterial: (id) => request.delete(`/materials/${id}`),
  banners: (params) => request.get('/banners', { params }),
  createBanner: (data) => request.post('/banners', data),
  updateBanner: (id, data) => request.put(`/banners/${id}`, data),
  deleteBanner: (id) => request.delete(`/banners/${id}`),
  users: () => request.get('/users')
};
