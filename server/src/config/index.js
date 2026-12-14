/*
 @FILE-DOC 后端配置读取
职责：用 dotenv 读取 server/.env，集中导出所有运行参数。
导出：port、dbHost/dbPort/dbUser/dbPassword/dbName、jwtSecret、maxPageSize（分页硬上限 50）。
注意：.env 不入库（见 .gitignore），换机器部署时只改这个文件即可。
*/
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });

module.exports = {
  port: Number(process.env.PORT || 3000),
  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'helping_farm',
    allowPublicKeyRetrieval: true,
    waitForConnections: true,
    connectionLimit: 10,
    charset: 'utf8mb4'
  },
  jwtSecret: process.env.JWT_SECRET || 'change-this-secret-in-production',
  jwtExpires: '7d',
  maxPageSize: 50
};
