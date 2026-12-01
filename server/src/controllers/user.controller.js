/*
 @FILE-DOC 用户列表控制器
关键函数：list() 返回最多 50 条用户，管理员接口。密码哈希在 model 层已被排除。
*/
const userModel = require('../models/user.model');
const { publicUser } = require('../middlewares/auth');
const { success } = require('../utils/response');

async function list(req, res) {
  const users = await userModel.list();
  return success(res, { list: users.map(publicUser) });
}

module.exports = { list };
