/*
 @FILE-DOC 用户表数据访问层（只写 SQL，不碰 HTTP）
关键函数：
  - findByUsername：登录用，返回含 password_hash 的完整行（仅 controller 内部使用）。
  - findById / list：查询时显式列出安全字段，绝不 SELECT password_hash。
  - create：新用户固定 role='user'，密码哈希由 controller 传入。
  - updateProfile：用 COALESCE 实现「传了才更新」，避免空值覆盖已有资料。
*/
const { query } = require('../db');

const findByUsername = async (username) => {
  const [rows] = await query('SELECT * FROM users WHERE username = ?', [username]);
  return rows[0] || null;
};

const findById = async (id) => {
  const [rows] = await query('SELECT id, username, nickname, phone, role, avatar, created_at FROM users WHERE id = ?', [id]);
  return rows[0] || null;
};

const create = async ({ username, passwordHash, nickname, phone }) => {
  const [result] = await query(
    'INSERT INTO users (username, password_hash, nickname, phone, role) VALUES (?, ?, ?, ?, ?)',
    [username, passwordHash, nickname || username, phone || null, 'user']
  );
  return findById(result.insertId);
};

const list = async () => {
  const [rows] = await query('SELECT id, username, nickname, phone, role, avatar, created_at FROM users ORDER BY id DESC LIMIT 50');
  return rows;
};

const updateProfile = async (id, { nickname, phone, avatar }) => {
  await query(
    'UPDATE users SET nickname = COALESCE(?, nickname), phone = COALESCE(?, phone), avatar = COALESCE(?, avatar) WHERE id = ?',
    [nickname || null, phone || null, avatar || null, id]
  );
  return findById(id);
};

module.exports = { findByUsername, findById, create, list, updateProfile };
