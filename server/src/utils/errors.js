/*
 @FILE-DOC 业务错误类型与异步包装
关键函数：
  - AppError：自定义错误类，携带 code/status/isOperational 三个字段。
  - badRequest/unauthorized/forbidden/notFound/conflict：各错误码工厂函数，对应 40001/40101/40301/40401/40901。
  - asyncHandler(fn)：包装异步路由，自动 catch 并 next(err)，避免每个 controller 写 try/catch。
  - pagination(query)：解析 page/pageSize 并按 maxPageSize 截断，返回 offset/pageSize。
*/
/** 业务异常：只携带可安全地返回给客户端的信息 */
class AppError extends Error {
  constructor(code, message, status = 400) {
    super(message);
    this.code = code;
    this.status = status;
    this.isOperational = true;
  }
}

const badRequest = (msg = '参数校验失败') => new AppError(40001, msg, 400);
const unauthorized = (msg = '请先登录') => new AppError(40101, msg, 401);
const forbidden = (msg = '无权限执行此操作') => new AppError(40301, msg, 403);
const notFound = (msg = '资源不存在') => new AppError(40401, msg, 404);
const conflict = (msg = '操作冲突') => new AppError(40901, msg, 409);

/** 包装异步路由，异常交由统一错误处理器 */
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

/** 分页参数：page>=1，pageSize 1..50（上限硬截断） */
function pagination(query, maxPageSize = 50) {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const rawSize = parseInt(query.pageSize, 10) || 10;
  const pageSize = Math.min(Math.max(1, rawSize), maxPageSize);
  return { page, pageSize, offset: (page - 1) * pageSize };
}

module.exports = { AppError, badRequest, unauthorized, forbidden, notFound, conflict, asyncHandler, pagination };
