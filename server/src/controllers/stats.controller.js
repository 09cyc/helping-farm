/*
 @FILE-DOC 经营概览控制器
关键函数：overview() 直接转调 stats.model.overview() 并用 success() 返回。管理员接口，挂 requireAdmin。
*/
const statsModel = require('../models/stats.model');
const { success } = require('../utils/response');

async function overview(req, res) {
  return success(res, await statsModel.overview());
}

module.exports = { overview };
