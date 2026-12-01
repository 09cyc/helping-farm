/*
 @FILE-DOC 内存限流中间件
关键函数：createLimiter({windowMs,max,prefix}) 返回一个 express 中间件。
实现：按「前缀:IP」在 Map 中记录时间窗内请求次数，超限返回 429/42901，并写 X-RateLimit-* 响应头。
清理：hits.size > 5000 时惰性删除过期记录，防止内存无限增长。
使用点：app.js 全局 300 次/15 分钟；routes/index.js 登录接口单独 20 次/15 分钟（防暴力破解）。
局限：单进程内存实现，多实例部署需换 Redis。
*/
const { fail } = require('../utils/response');

/**
 * 简易内存限流（单进程课程项目足够）：
 * 按 IP + 路由前缀记录时间窗内请求次数，超限时返回 429。
 */
function createLimiter({ windowMs = 15 * 60 * 1000, max = 300, prefix = 'global', message = '请求过于频繁，请稍后再试' } = {}) {
  const hits = new Map();
  return function limiter(req, res, next) {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const key = `${prefix}:${ip}`;
    const now = Date.now();
    let record = hits.get(key);
    if (!record || now - record.start >= windowMs) {
      record = { start: now, count: 0 };
      hits.set(key, record);
    }
    record.count += 1;
    // 惰性清理，避免长期运行内存膨胀
    if (hits.size > 5000) {
      for (const [k, v] of hits) if (now - v.start >= windowMs) hits.delete(k);
    }
    res.setHeader('X-RateLimit-Limit', String(max));
    res.setHeader('X-RateLimit-Remaining', String(Math.max(0, max - record.count)));
    if (record.count > max) {
      return fail(res, 42901, message, 429);
    }
    next();
  };
}

module.exports = { createLimiter };
