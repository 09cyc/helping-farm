/*
 @FILE-DOC 后端接口自动化测试（node:test，共 10 个用例）
运行前：MySQL 已启动 + npm run init + npm run seed + npm start。
用例覆盖：00 可用性 / 01 注册登录与脱敏 / 02 分页上限 / 03 SQL 注入 / 04 越权 / 05 未登录 / 06 错误不外泄 / 07 XSS / 08 下单事务 / 09 登录限流。
注意：限流用例会计入真实计数，重跑前建议重启后端清零 Map。
*/
/**
 * 接口自动化测试（node:test 原生，无需额外测试框架）
 * 运行前请确保：MySQL 已启动 && npm run init && npm run seed && npm start
 * 命令：cd server && npm test
 */
const test = require('node:test');
const assert = require('node:assert/strict');

const BASE = 'http://127.0.0.1:3000/api';
const suffix = Date.now().toString().slice(-8);

async function call(path, { method = 'GET', token, body } = {}) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: body ? JSON.stringify(body) : undefined
  });
  return { status: res.status, body: await res.json() };
}

async function login(username, password) {
  const res = await call('/auth/login', { method: 'POST', body: { username, password } });
  assert.equal(res.body.code, 0, `登录失败: ${res.body.message}`);
  return res.body.data.token;
}

let adminToken, userToken, username;

test('00 后端服务与数据库可用', async () => {
  const res = await call('/products?page=1&pageSize=1');
  assert.equal(res.status, 200);
  assert.equal(res.body.code, 0);
  assert.ok(Array.isArray(res.body.data.list));
});

test('01 注册 / 登录 / 脱敏：响应中不含 password_hash，手机号中间四位打码', async () => {
  username = `test_${suffix}`;
  const reg = await call('/auth/register', {
    method: 'POST', body: { username, password: 'test123456', nickname: '测试用户', phone: '13800138000' }
  });
  assert.equal(reg.body.code, 0);
  assert.ok(!JSON.stringify(reg.body).includes('password_hash'));
  assert.equal(reg.body.data.user.phone, '138****8000');
  userToken = await login(username, 'test123456');
  adminToken = await login('admin', 'admin123');
  const profile = await call('/auth/profile', { token: userToken });
  assert.equal(profile.body.data.user.username, username);
  assert.ok(!JSON.stringify(profile.body).includes('password_hash'));
});

test('02 分页参数上限：pageSize=999 被截断为 50', async () => {
  const res = await call('/products?pageSize=999');
  assert.equal(res.body.data.pageSize, 50);
});

test('03 SQL 注入防护：恶意 keyword 不报错、不返回全表', async () => {
  const normal = await call('/products?pageSize=50');
  const attack = await call("/products?keyword=%27%20OR%201%3D1--&pageSize=50");
  assert.equal(attack.body.code, 0);
  assert.ok(attack.body.data.total < normal.body.data.total);
});

test('04 越权访问：普通用户调用管理员接口返回 403', async () => {
  const res = await call('/products', {
    method: 'POST', token: userToken,
    body: { name: '越权测试商品', price: 1, stock: 1 }
  });
  assert.equal(res.status, 403);
  assert.equal(res.body.code, 40301);
});

test('05 未鉴权访问购物车返回 401', async () => {
  const res = await call('/cart');
  assert.equal(res.status, 401);
  assert.equal(res.body.code, 40101);
});

test('06 错误信息不外泄：不存在的商品返回友好提示，无 SQL/堆栈', async () => {
  const res = await call('/products/99999999');
  assert.equal(res.status, 404);
  assert.equal(res.body.code, 40401);
  assert.ok(!JSON.stringify(res.body).match(/SELECT|at Object|node_modules/i));
});

test('07 XSS 输入：script 标签作为纯文本存储，不作为 HTML 执行', async () => {
  const payload = '<script>alert(1)</script>';
  const created = await call('/products', {
    method: 'POST', token: adminToken,
    body: { name: 'XSS测试商品', subtitle: payload, price: 1, stock: 5, categoryId: 1, description: payload }
  });
  assert.equal(created.body.code, 0);
  assert.equal(created.body.data.product.subtitle, payload);
  const detail = await call(`/products/${created.body.data.product.id}`);
  assert.equal(detail.body.data.product.description, payload);
  // 前端统一使用 {{ }} 文本插值，浏览器将其当作文本渲染；见 admin/src/views/Products.vue
  await call(`/products/${created.body.data.product.id}`, { method: 'DELETE', token: adminToken });
});

test('08 下单事务：购物车扣减、库存减少、订单手机号脱敏', async () => {
  await call('/cart', { method: 'DELETE', token: userToken });
  const before = await call('/products/1');
  const stockBefore = before.body.data.product.stock;
  const added = await call('/cart', { method: 'POST', token: userToken, body: { productId: 1, quantity: 1 } });
  assert.equal(added.body.code, 0);
  const placed = await call('/orders', {
    method: 'POST', token: userToken,
    body: { receiverName: '测试用户', receiverPhone: '13800138000', receiverAddress: '四川省成都市示例村 1 号' }
  });
  assert.equal(placed.body.code, 0);
  const items = await call(`/orders/${placed.body.data.order.id}`, { token: userToken });
  assert.equal(items.body.data.order.receiver_phone, '138****8000');
  assert.equal(items.body.data.items.length, 1);
  const after = await call('/products/1');
  assert.equal(after.body.data.product.stock, stockBefore - 1);
  const cart = await call('/cart', { token: userToken });
  assert.equal(cart.body.data.list.length, 0);
});

test('09 限流：登录接口 15 分钟内超过 20 次返回 429', async () => {
  let limited = false;
  for (let i = 0; i < 24; i += 1) {
    const res = await call('/auth/login', { method: 'POST', body: { username: 'none', password: 'none' } });
    if (res.status === 429) { limited = true; assert.equal(res.body.code, 42901); break; }
  }
  assert.ok(limited, '未在 20 次内触发限流');
});
