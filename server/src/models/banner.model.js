/*
 @FILE-DOC 首页轮播图表数据访问层
关键函数：list（只取 status=1 上架的，供移动端展示）、listAll（管理端含下架）、create、update、remove。
排序统一按 sort_order ASC, id ASC。
*/
const { query } = require('../db');

const list = async () => {
  const [rows] = await query('SELECT * FROM banners WHERE status = 1 ORDER BY sort_order ASC, id ASC');
  return rows;
};

const listAll = async () => {
  const [rows] = await query('SELECT * FROM banners ORDER BY sort_order ASC, id ASC');
  return rows;
};

const create = async (data) => {
  const [result] = await query(
    'INSERT INTO banners (title, image_url, link, sort_order, status) VALUES (?, ?, ?, ?, ?)',
    [data.title, data.imageUrl, data.link || null, data.sortOrder || 0, data.status ?? 1]
  );
  const [rows] = await query('SELECT * FROM banners WHERE id = ?', [result.insertId]);
  return rows[0];
};

const update = async (id, data) => {
  await query(
    `UPDATE banners SET title = COALESCE(?, title), image_url = COALESCE(?, image_url),
      link = ?, sort_order = COALESCE(?, sort_order), status = COALESCE(?, status) WHERE id = ?`,
    [data.title || null, data.imageUrl || null, data.link || null, data.sortOrder ?? null, data.status ?? null, id]
  );
  const [rows] = await query('SELECT * FROM banners WHERE id = ?', [id]);
  return rows[0];
};

const remove = async (id) => query('DELETE FROM banners WHERE id = ?', [id]);

module.exports = { list, listAll, create, update, remove };
