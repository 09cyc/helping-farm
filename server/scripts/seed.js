/*
 @FILE-DOC 演示数据种子脚本
用法：npm run seed
职责：幂等写入初始账号（admin/demo）、3 个商品分类、6 件商品、8 条 AIGC 素材记录与 1 条首页轮播。
安全：所有密码经 bcryptjs哈希（cost 10）；素材 seed_value 格式为「追溯标识/本地追溯种子值」，与 docs/prompts.md 对照表一致。
注意：素材记录采用「不存在则插入，存在则 UPDATE 同步」策略，重跑 seed 可刷新追溯信息。
*/
const bcrypt = require('bcryptjs');
const { initDatabase, query, getPool } = require('../src/db');

const categories = [
  { name: '新鲜果蔬', description: '当季采摘，产地直发', image: '/static/categories/fruit.webp', sortOrder: 1 },
  { name: '粮油米面', description: '农家自产，安心主食', image: '/static/categories/grain.webp', sortOrder: 2 },
  { name: '土特产品', description: '地道风味，乡村好物', image: '/static/categories/specialty.webp', sortOrder: 3 }
];

const products = [
  { name: '阳山蜜桃', subtitle: '果园现摘 · 甜度 14°+', price: 39.9, originalPrice: 59.9, stock: 120, category: '新鲜果蔬', image: '/static/products/peach.webp' },
  { name: '高山云雾茶', subtitle: '手工炒制 · 清香回甘', price: 68, originalPrice: 88, stock: 80, category: '土特产品', image: '/static/products/tea.webp' },
  { name: '五常稻花香米', subtitle: '当季新米 · 5kg 装', price: 59.9, originalPrice: 79.9, stock: 60, category: '粮油米面', image: '/static/products/rice.webp' },
  { name: '现挖土蜂蜜', subtitle: '深山放养 · 500g', price: 88, originalPrice: 108, stock: 45, category: '土特产品', image: '/static/products/honey.webp' },
  { name: '阳光玫瑰葡萄', subtitle: '脆甜多汁 · 2斤装', price: 49.9, originalPrice: 69.9, stock: 8, category: '新鲜果蔬', image: '/static/products/grape.webp' },
  { name: '古法压榨菜籽油', subtitle: '非转基因 · 2.5L', price: 75, originalPrice: 95, stock: 35, category: '粮油米面', image: '/static/products/oil.webp' }
];

// seed_value 格式：<追溯标识>/<本地追溯种子值>，与 docs/prompts.md 的对照表一一对应
// 本地追溯种子 = SHA-256(标识|生成时间|提示词首句) 前 8 位，工具未返回模型随机种子，详见 prompts.md
const materials = [
  { name: '助农商城首页 Banner', type: 'image', url: '/static/banners/hero.webp', tool: 'AI 图像生成', seed: 'farm-2026-001/b0b65bcb' },
  { name: '蜜桃商品主图', type: 'image', url: '/static/products/peach.webp', tool: 'AI 图像生成', seed: 'peach-2026-002/09b2fafb' },
  { name: '高山云雾茶主图', type: 'image', url: '/static/products/tea.webp', tool: 'AI 图像生成', seed: 'tea-2026-003/e6b3f477' },
  { name: '五常稻花香米主图', type: 'image', url: '/static/products/rice.webp', tool: 'AI 图像生成', seed: 'rice-2026-004/2f5e9adc' },
  { name: '现挖土蜂蜜主图', type: 'image', url: '/static/products/honey.webp', tool: 'AI 图像生成', seed: 'honey-2026-005/b006265e' },
  { name: '阳光玫瑰葡萄主图', type: 'image', url: '/static/products/grape.webp', tool: 'AI 图像生成', seed: 'grape-2026-006/a0b7bc9c' },
  { name: '古法压榨菜籽油主图', type: 'image', url: '/static/products/oil.webp', tool: 'AI 图像生成', seed: 'oil-2026-007/ca352649' },
  { name: '果园宣传短片', type: 'video', url: '/static/videos/orchard-promo.mp4', tool: 'AI 视频生成', seed: 'orchard-2026-008/56752f61' }
];

(async () => {
  await initDatabase();

  // 初始账号：admin / admin123，demo / demo123
  for (const [username, password, nickname, role] of [
    ['admin', 'admin123', '助农管理员', 'admin'],
    ['demo', 'demo123', '体验用户', 'user']
  ]) {
    const [rows] = await query('SELECT id FROM users WHERE username = ?', [username]);
    if (!rows.length) {
      const hash = await bcrypt.hash(password, 10);
      await query('INSERT INTO users (username, password_hash, nickname, phone, role) VALUES (?, ?, ?, ?, ?)',
        [username, hash, nickname, '13800000000', role]);
      console.log('[seed] 创建账号:', username);
    }
  }

  for (const c of categories) {
    const [rows] = await query('SELECT id FROM categories WHERE name = ?', [c.name]);
    if (!rows.length) {
      await query('INSERT INTO categories (name, description, image, sort_order) VALUES (?, ?, ?, ?)',
        [c.name, c.description, c.image, c.sortOrder]);
    }
  }

  for (const p of products) {
    const [rows] = await query('SELECT id FROM products WHERE name = ?', [p.name]);
    if (!rows.length) {
      const [catRows] = await query('SELECT id FROM categories WHERE name = ?', [p.category]);
      await query(
        `INSERT INTO products (category_id, name, subtitle, price, original_price, stock, cover_image, images, description, is_ai_generated, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1)`,
        [catRows[0].id, p.name, p.subtitle, p.price, p.originalPrice, p.stock, p.image,
          JSON.stringify([p.image]), `${p.name}——来自乡村振兴帮扶产地的优质农产，${p.subtitle}。图片由 AI 生成，仅作课程演示。`]
      );
    }
  }

  for (const m of materials) {
    const [rows] = await query('SELECT id FROM materials WHERE name = ?', [m.name]);
    const values = [m.name, m.type, m.url, '详见 docs/prompts.md', m.tool, m.seed];
    if (!rows.length) {
      await query('INSERT INTO materials (name, type, url, prompt, tool, seed_value) VALUES (?, ?, ?, ?, ?, ?)', values);
    } else {
      // 幂等同步：追溯信息更新后重跑 seed 即可覆盖旧记录
      await query('UPDATE materials SET type=?, url=?, prompt=?, tool=?, seed_value=? WHERE id=?',
        [...values.slice(1), rows[0].id]);
    }
  }

  const [bannerRows] = await query('SELECT id FROM banners WHERE title = ?', ['产地直供，丰收到家']);
  if (!bannerRows.length) {
    await query('INSERT INTO banners (title, image_url, link, sort_order, status) VALUES (?, ?, ?, ?, 1)',
      ['产地直供，丰收到家', '/static/banners/hero.webp', '', 1]);
  }

  console.log('[seed] 演示数据写入完成');
  await getPool().end();
})().catch((err) => {
  console.error('[seed] 失败:', err.message);
  process.exitCode = 1;
});
