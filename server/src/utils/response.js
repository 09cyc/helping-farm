/*
 @FILE-DOC 统一响应体构造
关键函数：
  - success(res, data, message, status)：{ code:0, message:'success', data }
  - fail(res, code, message, status)：{ code, message, data:null }
全项目（前后端）共用这套 code/message/data 约定，见 .lingma/rules。
*/
/** 统一成功响应：{ code:0, message:'success', data } */
function success(res, data = null, message = 'success', status = 200) {
  return res.status(status).json({ code: 0, message, data });
}

/** 统一失败响应：业务错误码 + 用户可读信息，不泄漏堆栈或 SQL */
function fail(res, code, message, status = 400) {
  return res.status(status).json({ code, message, data: null });
}

module.exports = { success, fail };
