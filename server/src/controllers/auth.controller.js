/*
 @FILE-DOC 认证控制器（注册/登录/资料）
关键函数：
  - register：校验输入 → bcryptjs 哈希密码 → userModel.create → 返回 publicUser（无密码哈希）。
  - login：查用户 → bcrypt.compare 校验密码 → jsonwebtoken.sign 签发含 id 的 token。此路由在 routes 中单独挂 20 次限流。
  - profile / updateProfile：需登录，返回或更新当前用户资料，手机号一律脱敏。
*/
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../config');
const userModel = require('../models/user.model');
const { publicUser } = require('../middlewares/auth');
const { success } = require('../utils/response');
const { badRequest, conflict, unauthorized } = require('../utils/errors');
const { str, phone } = require('../utils/validators');

async function register(req, res) {
  const username = str(req.body.username, '用户名', { max: 50 });
  const password = str(req.body.password, '密码', { max: 100, min: 6 });
  const nickname = str(req.body.nickname, '昵称', { required: false, max: 50 });
  const userPhone = req.body.phone ? phone(req.body.phone) : null;
  if (await userModel.findByUsername(username)) throw conflict('用户名已存在');
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await userModel.create({ username, passwordHash, nickname, phone: userPhone });
  return success(res, { user: publicUser(user) }, '注册成功', 201);
}

async function login(req, res) {
  const username = str(req.body.username, '用户名', { max: 50 });
  const password = str(req.body.password, '密码', { max: 100 });
  const user = await userModel.findByUsername(username);
  if (!user || !(await bcrypt.compare(password, user.password_hash))) throw unauthorized('用户名或密码错误');
  const token = jwt.sign({ id: user.id, username: user.username }, config.jwtSecret, { expiresIn: config.jwtExpires });
  return success(res, { token, user: publicUser(user) }, '登录成功');
}

async function profile(req, res) {
  return success(res, { user: publicUser(req.user) });
}

async function updateProfile(req, res) {
  const nickname = str(req.body.nickname, '昵称', { required: false, max: 50 });
  const userPhone = req.body.phone ? phone(req.body.phone) : null;
  const avatar = str(req.body.avatar, '头像地址', { required: false, max: 255 });
  const user = await userModel.updateProfile(req.user.id, { nickname, phone: userPhone, avatar });
  return success(res, { user: publicUser(user) }, '资料已更新');
}

module.exports = { register, login, profile, updateProfile };
