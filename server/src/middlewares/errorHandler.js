/*
 @FILE-DOC 统一错误处理中间件
关键函数：
  - notFoundHandler：挂在 /api 路由之后，处理未匹配的接口路径，返回友好 404。
  - errorHandler：全局错误兜底。AppError（isOperational）按自带 code/status 返回；未知异常统一 50001「服务异常」，堆栈只写服务端日志，不返回客户端。
*/
const { fail } = require('../utils/response');

/** 404 统一走业务错误码 */
function notFoundHandler(req, res) {
  return fail(res, 40401, '接口不存在', 404);
}

/** 统一错误处理：堆栈只写服务端日志，客户端只收到友好信息 */
function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  if (err.isOperational) {
    return fail(res, err.code, err.message, err.status);
  }
  console.error('[error]', req.method, req.originalUrl, err);
  return fail(res, 50001, '服务器内部错误', 500);
}

module.exports = { notFoundHandler, errorHandler };
