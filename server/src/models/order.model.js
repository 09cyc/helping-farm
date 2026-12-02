/*
 @FILE-DOC 订单表数据访问层（项目核心逻辑所在）
关键函数：
  - list / count：支持管理员看全部（all=1）与普通用户只看自己的订单。
  - findById(id,userId,isAdmin)：非管理员强制追加 AND user_id = ?，防越权查看他人订单。
  - items：查订单明细快照。
  - createOrder(userId,receiver)：【事务下单】同一连接内完成：
      读购物车 → 校验下架/库存 → 写 orders → 逐项写 order_items 快照 →
      条件扣减库存（UPDATE ... WHERE stock >= quantity，affectedRows!==1 即抛错回滚）→ 清空购物车。
    条件扣减 + 事务是解决超卖的关键，任何一步失败整体回滚。
  - updateStatus / allowedStatus：状态流转与白名单校验（pending/paid/shipped/completed/cancelled）。
*/
const { query, transaction } = require('../db');

const list = async ({ userId, isAdmin, offset, pageSize, status = null }) => {
  const where = [];
  const params = [];
  if (!isAdmin) { where.push('user_id = ?'); params.push(userId); }
  if (status) { where.push('status = ?'); params.push(status); }
  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const [rows] = await query(
    `SELECT o.*, u.username FROM orders o JOIN users u ON o.user_id = u.id ${clause}
     ORDER BY o.id DESC LIMIT ? OFFSET ?`,
    [...params, pageSize, offset]
  );
  return rows;
};

const count = async ({ userId, isAdmin, status = null }) => {
  const where = [];
  const params = [];
  if (!isAdmin) { where.push('user_id = ?'); params.push(userId); }
  if (status) { where.push('status = ?'); params.push(status); }
  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const [rows] = await query(`SELECT COUNT(*) AS total FROM orders ${clause}`, params);
  return rows[0].total;
};

const findById = async (id, userId, isAdmin) => {
  const [rows] = await query(
    `SELECT o.*, u.username FROM orders o JOIN users u ON o.user_id = u.id
     WHERE o.id = ? ${isAdmin ? '' : 'AND o.user_id = ?'}`,
    isAdmin ? [id] : [id, userId]
  );
  return rows[0] || null;
};

const items = async (orderId) => {
  const [rows] = await query('SELECT * FROM order_items WHERE order_id = ?', [orderId]);
  return rows;
};

/** 下单：事务内锁库存、校验、扣减、生成订单与快照 */
async function createOrder(userId, receiver) {
  return transaction(async (conn) => {
    const [cartRows] = await conn.execute(
      `SELECT c.id AS cart_id, c.product_id, c.quantity, p.name, p.cover_image, p.price, p.stock, p.status
       FROM cart_items c JOIN products p ON c.product_id = p.id WHERE c.user_id = ?`,
      [userId]
    );
    if (!cartRows.length) throw Object.assign(new Error('购物车为空'), { code: 40002, status: 400, isOperational: true });
    for (const item of cartRows) {
      if (item.status !== 1) throw Object.assign(new Error(`商品「${item.name}」已下架`), { code: 40902, status: 409, isOperational: true });
      if (item.quantity > item.stock) throw Object.assign(new Error(`商品「${item.name}」库存不足`), { code: 40902, status: 409, isOperational: true });
    }
    const total = cartRows.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);
    const orderNo = `HF${Date.now()}${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`;
    const [orderResult] = await conn.execute(
      `INSERT INTO orders (order_no, user_id, total_amount, status, receiver_name, receiver_phone, receiver_address, remark)
       VALUES (?, ?, ?, 'paid', ?, ?, ?, ?)`,
      [orderNo, userId, total, receiver.receiverName, receiver.receiverPhone, receiver.receiverAddress, receiver.remark || null]
    );
    const orderId = orderResult.insertId;
    for (const item of cartRows) {
      await conn.execute(
        `INSERT INTO order_items (order_id, product_id, product_name, product_image, price, quantity, subtotal)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [orderId, item.product_id, item.name, item.cover_image, item.price, item.quantity, Number(item.price) * item.quantity]
      );
      // 条件扣减 + 行级锁，避免超卖
      const [updateResult] = await conn.execute(
        'UPDATE products SET stock = stock - ?, sales = sales + ? WHERE id = ? AND stock >= ?',
        [item.quantity, item.quantity, item.product_id, item.quantity]
      );
      if (updateResult.affectedRows !== 1) {
        throw Object.assign(new Error(`商品「${item.name}」库存不足`), { code: 40902, status: 409, isOperational: true });
      }
    }
    await conn.execute('DELETE FROM cart_items WHERE user_id = ?', [userId]);
    return { id: orderId, orderNo, totalAmount: total };
  });
}

const allowedStatus = ['pending', 'paid', 'shipped', 'completed', 'cancelled'];

async function updateStatus(id, status) {
  if (!allowedStatus.includes(status)) return null;
  const [result] = await query('UPDATE orders SET status = ? WHERE id = ?', [status, id]);
  return result.affectedRows > 0 ? findById(id, null, true) : null;
}

module.exports = { list, count, findById, items, createOrder, updateStatus, allowedStatus };
