# 乡村振兴助农商城（HelpingFarm）

网页前端技术综合大作业：Vue 3 + Element Plus（PC 管理端） / uni-app（移动端） / Express + MySQL（后端） / AIGC 素材。

> 所有文件均位于 `D:\vue-work\big`，MySQL 免安装版位于 `D:\vue-work\big\tools\mysql-8.4.6-winx64`，不占用 C 盘。

## 一、环境

- Node.js 22、npm 10
- MySQL 8.4.6（本项目已下载并初始化在本目录）
- 初始账号：管理员 `admin / admin123`，普通用户 `demo / demo123`

## 二、启动顺序

### 1. 启动 MySQL（如已启动可跳过）

```bash
"D:\vue-work\big\tools\mysql-8.4.6-winx64\bin\mysqld.exe" \
  --basedir="D:\vue-work\big\tools\mysql-8.4.6-winx64" \
  --datadir="D:\vue-work\big\tools\mysql-8.4.6-winx64\data" \
  --port=3306 --bind-address=127.0.0.1 --console
```

验证：`"D:\vue-work\big\tools\mysql-8.4.6-winx64\bin\mysql.exe" -h 127.0.0.1 -u root -pHelping@2026 -e "SELECT 1"`

### 2. 启动后端

```bash
cd D:\vue-work\big\server
npm install
npm run init     # 自动建库建表
npm run seed     # 写入演示数据（幂等）
npm start        # http://localhost:3000/api
```

配置在 `server/.env`（端口、数据库账号密码、JWT 密钥）。

### 3. 启动 PC 管理端

```bash
cd D:\vue-work\big\admin
npm install
npm run dev      # http://127.0.0.1:5173
npm run build    # 打包到 dist
npm run preview  # 预览打包结果 http://127.0.0.1:4173
```

### 4. 启动移动端

```bash
cd D:\vue-work\big\mobile
npm install
npm run dev:h5          # H5 http://127.0.0.1:5174
npm run build:h5        # 产物 dist/build/h5
npm run build:mp-weixin # 产物 dist/build/mp-weixin
```

微信小程序：用微信开发者工具「导入项目」选择 `mobile/dist/build/mp-weixin`，AppID 可先选测试号，并在详情中勾选「不校验合法域名」。真机调试时把 `mobile/src/common/config.js` 中的 `127.0.0.1` 改为电脑局域网 IP。

## 三、目录说明

| 目录 | 内容 |
|---|---|
| `docs/` | 需求与设计说明书、接口文档、**接口真实调用记录**、自测报告、测试报告、合规清单、AI 使用声明、素材清单、提示词记录、**现场答辩问答准备**、证据（均为 Markdown 源稿） |
| `word文档/` | **提交用 Word（.docx）**：需求与设计说明书、接口自测报告、测试报告、素材来源与授权清单、AI 使用声明（各含封面、目录、页脚页码，由 `docs/` 源稿忠实转换） |
| `server/` | Express 后端（config/db/models/controllers/routes/middlewares/utils）+ database.sql + 自动化测试 |
| `admin/` | Vue 3 + Element Plus 管理端 |
| `mobile/` | uni-app 移动端（H5 / 微信小程序） |
| `assets/` | AIGC 素材成品（WebP / MP4）与原始生成文件 |
| `答辩PPT/` | 10 页答辩演示文稿与逐页源文件 |
| `.lingma/rules` | 三端共用开发规范 |
| `tools/` | 本项目自带的 MySQL 8.4.6 免安装版 |

## 四、常用命令

```bash
cd server && npm test        # 10 个接口自动化用例（重跑前重启后端清限流计数）
cd admin && npm run build    # PC 端打包验证
cd mobile && npm run build:h5 && npm run build:mp-weixin  # 移动端双端构建
```

## 五、Git

```bash
git log --oneline
# 分支：main（可运行）/ develop / feature-xxx
# 提交格式：feat|fix|docs|test|refactor|chore: 描述
```
