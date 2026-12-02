/*
 @FILE-DOC 购物车表数据访问层
关键函数：
  - list(userId)：JOIN products 返回商品名/价格/封面/库存快照，并计算 subtotal。
  - findItem：判断某商品是否已在购物车。
  - add：ON DUPLICATE KEY UPDATE + LEAST(...,99)，重复加购自动累加且封顶 99。
  - updateQuantity / remove / clear：均带 user_id 条件，防止跨用户越权操作。
*/
const { query } = require('../db');

const list = async (userId) => {
  const [rows] = await query(
    `SELECT c.id, c.product_id AS productId, c.quantity, p.name AS productName, p.price,
            p.cover_image AS coverImage, p.stock, (p.price * c.quantity) AS subtotal
     FROM cart_items c JOIN products p ON c.product_id = p.id
     WHERE c.user_id = ? ORDER BY c.id DESC`,
    [userId]
  );
  return rows;
};

const findItem = async (userId, productId) => {
  const [rows] = await query('SELECT * FROM cart_items WHERE user_id = ? AND product_id = ?', [userId, productId]);
  return rows[0] || null;
};

const add = async (userId, productId, quantity) => {
  await query(
    `INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE quantity = LEAST(quantity + VALUES(quantity), 99)`,
    [userId, productId, quantity]
  );
};

const updateQuantity = async (id, userId, quantity) => {
  await query('UPDATE cart_items SET quantity = ? WHERE id = ? AND user_id = ?', [quantity, id, userId]);
};

const remove = async (id, userId) => query('DELETE FROM cart_items WHERE id = ? AND user_id = ?', [id, userId]);

const clear = async (userId) => query('DELETE FROM cart_items WHERE user_id = ?', [userId]);

module.exports = { list, findItem, add, updateQuantity, remove, clear };
