/*
 @FILE-DOC 商品表数据访问层（含分页与联表查询）
关键函数：
  - list({offset,pageSize,categoryId,keyword,status,onlyOnSale})：分页 + 分类/关键词/状态筛选，LEFT JOIN categories 取分类名。
    注意：WHERE 条件全部加 p. 表前缀，否则联表时 name 列会产生 ambiguous 歧义（开发中真实踩过的坑）。
  - count：与 list 同条件的总数统计，供分页使用。
  - findById / create / update / remove：单商品 CRUD。images 字段存 JSON 字符串，is_ai_generated 标记 AI 素材。
*/
const { query } = require('../db');

/** 列表查询：全部条件均使用 ? 占位符，杜绝 SQL 注入 */
async function list({ offset, pageSize, categoryId = null, keyword = null, status = null, onlyOnSale = false }) {
  const where = [];
  const params = [];
  if (categoryId) { where.push('p.category_id = ?'); params.push(categoryId); }
  if (keyword) { where.push('(p.name LIKE ? OR p.subtitle LIKE ?)'); params.push(`%${keyword}%`, `%${keyword}%`); }
  if (status !== null && status !== undefined) { where.push('p.status = ?'); params.push(status); }
  if (onlyOnSale) where.push('p.status = 1');
  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const sql = `SELECT p.*, c.name AS category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id ${clause} ORDER BY p.id DESC LIMIT ? OFFSET ?`;
  const [rows] = await query(sql, [...params, pageSize, offset]);
  return rows;
}

async function count({ categoryId = null, keyword = null, status = null, onlyOnSale = false } = {}) {
  const where = [];
  const params = [];
  if (categoryId) { where.push('category_id = ?'); params.push(categoryId); }
  if (keyword) { where.push('(name LIKE ? OR subtitle LIKE ?)'); params.push(`%${keyword}%`, `%${keyword}%`); }
  if (status !== null && status !== undefined) { where.push('status = ?'); params.push(status); }
  if (onlyOnSale) where.push('status = 1');
  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const [rows] = await query(`SELECT COUNT(*) AS total FROM products ${clause}`, params);
  return rows[0].total;
}

const findById = async (id) => {
  const [rows] = await query(
    'SELECT p.*, c.name AS category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.id = ?',
    [id]
  );
  return rows[0] || null;
};

const create = async (data) => {
  const [result] = await query(
    `INSERT INTO products (category_id, name, subtitle, price, original_price, stock, cover_image, images, description, is_ai_generated, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [data.categoryId, data.name, data.subtitle, data.price, data.originalPrice, data.stock,
      data.coverImage, data.images ? JSON.stringify(data.images) : null, data.description,
      data.isAiGenerated ? 1 : 0, data.status ?? 1]
  );
  return findById(result.insertId);
};

const update = async (id, data) => {
  const fields = [];
  const params = [];
  const map = {
    categoryId: 'category_id', name: 'name', subtitle: 'subtitle', price: 'price',
    originalPrice: 'original_price', stock: 'stock', coverImage: 'cover_image',
    description: 'description', status: 'status'
  };
  for (const [key, column] of Object.entries(map)) {
    if (data[key] !== undefined && data[key] !== null) { fields.push(`${column} = ?`); params.push(data[key]); }
  }
  if (data.images !== undefined) { fields.push('images = ?'); params.push(JSON.stringify(data.images)); }
  if (data.isAiGenerated !== undefined) { fields.push('is_ai_generated = ?'); params.push(data.isAiGenerated ? 1 : 0); }
  if (!fields.length) return findById(id);
  params.push(id);
  await query(`UPDATE products SET ${fields.join(', ')} WHERE id = ?`, params);
  return findById(id);
};

const remove = async (id) => query('DELETE FROM products WHERE id = ?', [id]);

module.exports = { list, count, findById, create, update, remove };
