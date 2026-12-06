/*
 @FILE-DOC 移动端 HTTP 请求统一封装（uni.request）
职责：所有接口调用的入口，与 PC 端共用 code/message/data 约定。
  - request(url,method,data,needAuth)：自动拼接 BASE_URL，needAuth 时加 Bearer token；
    code===0 返回 data；40101 清除本地登录态；其余用 uni.showToast 提示错误。
  - api：集中导出 15 个接口方法（登录/商品/分类/购物车/订单/素材等）。
  - requireLogin()：页面调用前检查 hf_token，未登录提示并跳转登录页。
*/
import { BASE_URL } from './config';

/** 统一请求：与 PC 端共用 code/message/data 约定和错误处理口径 */
function request(url, method = 'GET', data = {}, needAuth = false) {
  const token = uni.getStorageSync('hf_token');
  return new Promise((resolve, reject) => {
    uni.request({
      url: `${BASE_URL}${url}`,
      method,
      data,
      header: {
        'Content-Type': 'application/json',
        ...(needAuth && token ? { Authorization: `Bearer ${token}` } : {})
      },
      success: (res) => {
        const body = res.data || {};
        if (body.code === 0) return resolve(body.data);
        if (body.code === 40101) {
          uni.removeStorageSync('hf_token');
          uni.removeStorageSync('hf_user');
        }
        uni.showToast({ title: body.message || '请求失败', icon: 'none' });
        reject(new Error(body.message));
      },
      fail: (err) => {
        uni.showToast({ title: '网络连接失败', icon: 'none' });
        reject(err);
      }
    });
  });
}

export const api = {
  login: (data) => request('/auth/login', 'POST', data),
  register: (data) => request('/auth/register', 'POST', data),
  profile: () => request('/auth/profile', 'GET', {}, true),
  categories: () => request('/categories'),
  banners: () => request('/banners'),
  products: (params) => request('/products', 'GET', params),
  product: (id) => request(`/products/${id}`),
  cart: () => request('/cart', 'GET', {}, true),
  addCart: (data) => request('/cart', 'POST', data, true),
  updateCart: (id, quantity) => request(`/cart/${id}`, 'PUT', { quantity }, true),
  removeCart: (id) => request(`/cart/${id}`, 'DELETE', {}, true),
  clearCart: () => request('/cart', 'DELETE', {}, true),
  orders: (params) => request('/orders', 'GET', params, true),
  order: (id) => request(`/orders/${id}`, 'GET', {}, true),
  createOrder: (data) => request('/orders', 'POST', data, true),
  materials: () => request('/materials')
};

export function requireLogin() {
  if (!uni.getStorageSync('hf_token')) {
    uni.showToast({ title: '请先登录', icon: 'none' });
    setTimeout(() => uni.navigateTo({ url: '/pages/auth/login' }), 500);
    return false;
  }
  return true;
}
