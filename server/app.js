/*
 @FILE-DOC 后端总入口（Express 应用装配）
职责：创建 Express 应用并按顺序装配所有中间件。
中间件顺序（顺序很关键）：
  1. cors 跨域；2. express.json 解析请求体（限 1MB）；
  3. 全局限流 createLimiter（15 分钟 300 次）；
  4. /static 静态目录：直接对外提供 assets/ 下的 AIGC 图片与视频；
  5. /api 业务路由（见 src/routes/index.js）；
  6. /api 404 处理器 + 统一错误处理器（必须放最后才能兜住前面所有异常）。
启动：仅当 require.main === module 时 initDatabase() 后 listen(config.port)。
导出 app 供 tests/api.test.js 复用，避免测试另起服务。
*/
const path = require('path');
const express = require('express');
const cors = require('cors');
const config = require('./src/config');
const { initDatabase } = require('./src/db');
const routes = require('./src/routes');
const { createLimiter } = require('./src/middlewares/rateLimit');
const { notFoundHandler, errorHandler } = require('./src/middlewares/errorHandler');

const app = express();

app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(createLimiter({ windowMs: 15 * 60 * 1000, max: 300, prefix: 'global' }));

// AIGC 素材静态目录（图片 WebP / 视频 MP4）
app.use('/static', express.static(path.join(__dirname, '..', 'assets'), {
  setHeaders(res, filePath) {
    if (filePath.endsWith('.webp')) res.setHeader('Content-Type', 'image/webp');
  }
}));

app.use('/api', routes);
app.use('/api', notFoundHandler);
app.use(errorHandler);

if (require.main === module) {
  initDatabase()
    .then(() => {
      app.listen(config.port, () => console.log(`[server] 助农商城后端已启动: http://localhost:${config.port}/api`));
    })
    .catch((err) => {
      console.error('[server] 数据库初始化失败，请确认 MySQL 已启动且账号密码正确:', err.message);
      process.exitCode = 1;
    });
}

module.exports = app;
