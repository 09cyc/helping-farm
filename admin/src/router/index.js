/*
 @FILE-DOC PC 管理端路由表
结构：
  - /login：登录页，meta.public=true 表示免登录。
  - /：Layout 布局，redirect 到 /dashboard，其 children 为 7 个管理页面（仪表盘/商品/分类/订单/素材/轮播/用户），meta.title 供面包屑显示。
守卫：router.beforeEach 检查非 public 路由是否已存 hf_token，未登录跳转 /login。
历史模式：createWebHashHistory（hash 路由，刷新不会 404，便于本地 preview 直接访问）。
*/
import { createRouter, createWebHashHistory } from 'vue-router';
import Layout from '../layout/Layout.vue';

const routes = [
  { path: '/login', component: () => import('../views/Login.vue'), meta: { public: true } },
  {
    path: '/', component: Layout, redirect: '/dashboard',
    children: [
      { path: 'dashboard', component: () => import('../views/Dashboard.vue'), meta: { title: '仪表盘' } },
      { path: 'products', component: () => import('../views/Products.vue'), meta: { title: '商品管理' } },
      { path: 'categories', component: () => import('../views/Categories.vue'), meta: { title: '分类管理' } },
      { path: 'orders', component: () => import('../views/Orders.vue'), meta: { title: '订单管理' } },
      { path: 'materials', component: () => import('../views/Materials.vue'), meta: { title: 'AIGC 素材' } },
      { path: 'banners', component: () => import('../views/Banners.vue'), meta: { title: '轮播图管理' } },
      { path: 'users', component: () => import('../views/Users.vue'), meta: { title: '用户管理' } }
    ]
  }
];

const router = createRouter({ history: createWebHashHistory(), routes });

router.beforeEach((to) => {
  if (!to.meta.public && !localStorage.getItem('hf_token')) return { path: '/login' };
  return true;
});

export default router;
