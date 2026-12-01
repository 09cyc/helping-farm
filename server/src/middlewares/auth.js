/*
 @FILE-DOC 鉴权中间件（JWT + 角色）
关键函数：
  - requireAuth：从 Authorization: Bearer <token> 取 token → jwt.verify → 再查库取最新用户 → 写入 req.user。
    关键点：每次请求都回查数据库，而非只信 token payload，确保角色变更立即生效。
  - requireAdmin：检查 req.user.role === 'admin'，否则返回 403/40301。挂载在 routes/index.js 的管理员路由段之前。
  - publicUser：白名单式构造安全用户对象，永不返回 password_hash，手机号走 maskPhone 脱敏。
*/
const jwt = require('jsonwebtoken');
const config = require('../config');
const { query } = require('../db');
const { unauthorized, forbidden } = require('../utils/errors');
const { maskPhone } = require('../utils/validators');

/** 脱敏后的用户对象，绝不返回 password_hash */
function publicUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    username: row.username,
    nickname: row.nickname,
    phone: maskPhone(row.phone),
    role: row.role,
    avatar: row.avatar,
    createdAt: row.created_at
  };
}

async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) throw unauthorized('请先登录');
    let payload;
    try {
      payload = jwt.verify(token, config.jwtSecret);
    } catch {
      throw unauthorized('登录已过期，请重新登录');
    }
    const [rows] = await query('SELECT id, username, nickname, phone, role, avatar, created_at FROM users WHERE id = ?', [payload.id]);
    if (!rows.length) throw unauthorized('账号不存在');
    req.user = rows[0];
    next();
  } catch (err) {
    next(err);
  }
}

function requireAdmin(req, res, next) {
  if (!req.user) return next(unauthorized());
  if (req.user.role !== 'admin') return next(forbidden('需要管理员权限'));
  next();
}

module.exports = { requireAuth, requireAdmin, publicUser };
