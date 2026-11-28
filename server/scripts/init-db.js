/*
 @FILE-DOC 数据库初始化命令行脚本
用法：npm run init
职责：调用 db.initDatabase() 建库建表，不做任何数据写入。可安全重复执行。
*/
const { initDatabase, getPool } = require('../src/db');

(async () => {
  await initDatabase();
  const pool = getPool();
  const [rows] = await pool.query("SELECT TABLE_NAME FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() ORDER BY TABLE_NAME");
  console.log('[init] 已建表:', rows.map((r) => r.TABLE_NAME).join(', '));
  await pool.end();
})().catch((err) => {
  console.error('[init] 失败:', err.message);
  process.exitCode = 1;
});
