/*
 @FILE-DOC 经营统计聚合查询
关键函数：overview() 一次返回 6 项指标：商品数、订单数、销售额（排除已取消）、
用户数、低库存商品数（stock<10 且上架）、待处理订单数（paid/shipped）。
*/
const { query } = require('../db');

async function overview() {
  const [products] = await query('SELECT COUNT(*) AS total FROM products');
  const [orders] = await query("SELECT COUNT(*) AS total, COALESCE(SUM(total_amount),0) AS sales FROM orders WHERE status NOT IN ('cancelled')");
  const [users] = await query("SELECT COUNT(*) AS total FROM users WHERE role = 'user'");
  const [lowStock] = await query('SELECT COUNT(*) AS total FROM products WHERE stock < 10 AND status = 1');
  const [pending] = await query("SELECT COUNT(*) AS total FROM orders WHERE status IN ('paid','shipped')");
  return {
    products: products[0].total,
    orders: orders[0].total,
    sales: Number(orders[0].sales),
    users: users[0].total,
    lowStock: lowStock[0].total,
    pendingOrders: pending[0].total
  };
}

module.exports = { overview };
