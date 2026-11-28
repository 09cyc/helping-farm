/*
 @FILE-DOC 数据库连接池与事务封装（后端基础设施）
关键函数：
  - getPool()：懒加载创建 mysql2/promise 连接池，避免重复建池。
  - initDatabase()：读取 database.sql，先 CREATE DATABASE 再逐条执行建表语句；支持幂等重复执行。
  - query(sql, params)：所有业务 SQL 的唯一入口，统一用 ? 占位符传参，杜绝 SQL 注入。
  - transaction(fn)：取连接 → BEGIN → 执行 fn(conn) → COMMIT，异常自动 ROLLBACK 并释放连接。
使用场景：下单（models/order.model.js createOrder）必须走 transaction，保证库存扣减与订单写入原子性。
*/
const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
const config = require('../config');

let pool = null;

/** 获取连接池（单例） */
function getPool() {
  if (!pool) pool = mysql.createPool(config.db);
  return pool;
}

/** 启动前自动建库建表；需要 MySQL 已启动且账号有建库权限 */
async function initDatabase() {
  const { database, ...serverConfig } = config.db;
  const conn = await mysql.createConnection(serverConfig);
  try {
    await conn.query(
      `CREATE DATABASE IF NOT EXISTS \`${database}\` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
  } finally {
    await conn.end();
  }
  pool = mysql.createPool(config.db);
  const sql = fs.readFileSync(path.join(__dirname, '..', '..', 'database.sql'), 'utf8');
  // 本项目的 SQL 文件中不包含含分号的存储过程/触发器，按分号拆分是安全的
  for (const statement of sql.split(';')) {
    const trimmed = statement.trim();
    if (trimmed && !trimmed.startsWith('--')) {
      await pool.query(trimmed);
    }
  }
  console.log('[db] 数据库初始化完成:', database);
}

/** 参数化查询统一入口：sql 中使用 ? 占位符，params 为值数组 */
function query(sql, params = []) {
  return getPool().query(sql, params);
}

/** 事务封装：回调收到 connection，所有查询使用 connection.execute */
async function transaction(callback) {
  const conn = await getPool().getConnection();
  try {
    await conn.beginTransaction();
    const result = await callback(conn);
    await conn.commit();
    return result;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

module.exports = { getPool, initDatabase, query, transaction };
