/*
 @FILE-DOC 分类表数据访问层
关键函数：list（按 sort_order 排序）、findById、create、update（COALESCE 部分更新）、remove。
所有 SQL 均使用 ? 占位符。
*/
const { query } = require('../db');

const list = async () => {
  const [rows] = await query('SELECT * FROM categories ORDER BY sort_order ASC, id ASC');
  return rows;
};

const findById = async (id) => {
  const [rows] = await query('SELECT * FROM categories WHERE id = ?', [id]);
  return rows[0] || null;
};

const create = async ({ name, description, image, sortOrder }) => {
  const [result] = await query(
    'INSERT INTO categories (name, description, image, sort_order) VALUES (?, ?, ?, ?)',
    [name, description || null, image || null, sortOrder || 0]
  );
  return findById(result.insertId);
};

const update = async (id, { name, description, image, sortOrder }) => {
  await query(
    'UPDATE categories SET name = COALESCE(?, name), description = ?, image = ?, sort_order = COALESCE(?, sort_order) WHERE id = ?',
    [name || null, description || null, image || null, sortOrder ?? null, id]
  );
  return findById(id);
};

const remove = async (id) => query('DELETE FROM categories WHERE id = ?', [id]);

module.exports = { list, findById, create, update, remove };
