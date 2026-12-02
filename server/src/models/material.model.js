/*
 @FILE-DOC AIGC 素材表数据访问层
关键函数：list、create（存 name/type/url/prompt/tool/seed_value）、remove。
seed_value 保存「追溯标识/本地追溯种子值」，可对照 docs/prompts.md 复算。
*/
const { query } = require('../db');

const list = async () => {
  const [rows] = await query('SELECT * FROM materials ORDER BY id DESC');
  return rows;
};

const create = async (data) => {
  const [result] = await query(
    'INSERT INTO materials (name, type, url, prompt, tool, seed_value) VALUES (?, ?, ?, ?, ?, ?)',
    [data.name, data.type || 'image', data.url, data.prompt || null, data.tool || null, data.seedValue || null]
  );
  const [rows] = await query('SELECT * FROM materials WHERE id = ?', [result.insertId]);
  return rows[0];
};

const remove = async (id) => query('DELETE FROM materials WHERE id = ?', [id]);

module.exports = { list, create, remove };
