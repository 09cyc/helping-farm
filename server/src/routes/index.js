/*
 @FILE-DOC API 路由总表（接口清单的唯一真相）
结构分三段，中间件挂载顺序决定权限：
  1. 公开接口：/auth/register、/auth/login（额外挂 loginLimiter）、/categories GET、/products GET、/materials GET、/banners GET
  2. router.use(requireAuth) 之后：/auth/profile、/cart/*、/orders 读写 —— 全部需要登录
  3. router.use(requireAdmin) 之后：商品/分类/订单状态/素材/轮播的写操作、/stats/overview、/users —— 需管理员
所有 controller 都用 wrap()（即 asyncHandler）包装，异步异常自动进错误中间件。
*/
const express = require('express');
const router = express.Router();

const auth = require('../controllers/auth.controller');
const goods = require('../controllers/goods.controller');
const cart = require('../controllers/cart.controller');
const order = require('../controllers/order.controller');
const stats = require('../controllers/stats.controller');
const { requireAuth, requireAdmin } = require('../middlewares/auth');
const { createLimiter } = require('../middlewares/rateLimit');
const { asyncHandler } = require('../utils/errors');

const wrap = (fn) => asyncHandler(fn);
const loginLimiter = createLimiter({ windowMs: 15 * 60 * 1000, max: 20, prefix: 'login' });

// 公开接口
router.post('/auth/register', wrap(auth.register));
router.post('/auth/login', loginLimiter, wrap(auth.login));
router.get('/categories', wrap(goods.categoryList));
router.get('/products', wrap(goods.productList));
router.get('/products/:id', wrap(goods.productDetail));
router.get('/materials', wrap(goods.materialList));
router.get('/banners', wrap(goods.bannerList));

// 需要登录
router.use(requireAuth);
router.get('/auth/profile', wrap(auth.profile));
router.put('/auth/profile', wrap(auth.updateProfile));
router.get('/cart', wrap(cart.list));
router.post('/cart', wrap(cart.add));
router.put('/cart/:id', wrap(cart.update));
router.delete('/cart/:id', wrap(cart.remove));
router.delete('/cart', wrap(cart.clear));
router.get('/orders', wrap(order.list));
router.get('/orders/:id', wrap(order.detail));
router.post('/orders', wrap(order.create));

// 管理员接口：JWT + 角色双重校验
router.use(requireAdmin);
router.post('/categories', wrap(goods.categoryCreate));
router.put('/categories/:id', wrap(goods.categoryUpdate));
router.delete('/categories/:id', wrap(goods.categoryRemove));
router.post('/products', wrap(goods.productCreate));
router.put('/products/:id', wrap(goods.productUpdate));
router.delete('/products/:id', wrap(goods.productRemove));
router.put('/orders/:id/status', wrap(order.updateStatus));
router.post('/materials', wrap(goods.materialCreate));
router.delete('/materials/:id', wrap(goods.materialRemove));
router.post('/banners', wrap(goods.bannerCreate));
router.put('/banners/:id', wrap(goods.bannerUpdate));
router.delete('/banners/:id', wrap(goods.bannerRemove));
router.get('/stats/overview', wrap(stats.overview));
router.get('/users', wrap(require('../controllers/user.controller').list));

module.exports = router;
