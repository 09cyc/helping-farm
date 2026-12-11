# AIGC 素材提示词记录

> 记录原则：每条素材均保留**提示词原文、所用工具、生成时间、种子/追溯标识、人工修改**。  
> 本项目的图像与视频均由 AI 工具生成；工具接口未返回随机种子参数值，故以「提示词 + 生成时间戳 + 原始文件 + 本地追溯种子值」作为可追溯标识。  
> 生成时间均为 2026-12-02（GMT+8），原始 PNG 保存在 `assets/generated/`，成品为 WebP/MP4。

### 追溯种子值说明（重要）

生成工具未提供可读取的随机种子（seed）参数。为保证"种子值可追溯"且**不虚构模型参数**，本项目为每条素材计算一个可复现的**本地追溯种子值**：

```
本地追溯种子 = SHA-256( 追溯标识 | 生成时间 | 提示词首句 ) 取前 8 位十六进制
```

该值是本项目自定义的**追溯哈希**，不是模型生成时的随机种子；其作用是让任意一条素材都能由公开记录重新计算、核对，且与数据库 `materials.seed_value`、管理端素材列表中的值一一对应。计算方式见下表：

| 素材 | 追溯标识 | 本地追溯种子值 | 计算输入（标识｜生成时间｜提示词首句） |
|---|---|---|---|
| Banner | `farm-2026-001` | `b0b65bcb` | 标识 + 14:46:06 + "Wide banner image..." |
| 蜜桃 | `peach-2026-002` | `09b2fafb` | 标识 + 14:46:29 + "E-commerce product photo of fresh ripe honey peaches..." |
| 云雾茶 | `tea-2026-003` | `e6b3f477` | 标识 + 14:46:51 + "E-commerce product photo of Chinese mountain cloud tea leaves..." |
| 稻花香米 | `rice-2026-004` | `2f5e9adc` | 标识 + 14:47:41 + "E-commerce product photo of a cloth sack..." |
| 土蜂蜜 | `honey-2026-005` | `b006265e` | 标识 + 14:48:32 + "E-commerce product photo of a glass jar..." |
| 阳光玫瑰 | `grape-2026-006` | `a0b7bc9c` | 标识 + 14:49:03 + "E-commerce product photo of shiny green Shine Muscat grapes..." |
| 菜籽油 | `oil-2026-007` | `ca352649` | 标识 + 14:49:25 + "E-commerce product photo of a clear bottle..." |
| 宣传短片 | `orchard-2026-008` | `56752f61` | 标识 + 14:52:14 + "A gentle cinematic 5-second shot..." |

校验命令（在任意 Python 环境可执行）：

```bash
python -c "import hashlib; print(hashlib.sha256('farm-2026-001|2026-12-02 14:46:06|Wide banner image for a Chinese rural revitalization'.encode()).hexdigest()[:8])"
# 输出 b0b65bcb
```

---

## 1. 首页 Banner（banners/hero.webp）

- **提示词原文**：
  > Wide banner image for a Chinese rural revitalization agricultural e-commerce website: golden hour sunlight over terraced orchards and fields, wooden baskets filled with fresh peaches, tea leaves, rice and honey in foreground, warm welcoming atmosphere, soft flat illustration style with subtle texture, green and golden color palette, clean composition with negative space, no text, no logo
- **工具**：AI 图像生成（ImageGen）
- **生成时间**：2026-12-02 14:46:06
- **种子/追溯标识**：`farm-2026-001` / 原始文件 `Wide_banner_image_for_a_Chines_2026-12-02T06-46-06.png`
- **尺寸/格式**：1536×1024 PNG → 1536×1024 WebP（质量 78，267 KB）
- **可见标识**：图片内嵌“AI生成”水印 + 页面角标
- **人工修改**：压缩为 WebP；裁切为首页轮播比例；在移动端与 PC 端添加可见“AI 生成”角标

## 2. 商品图（products/peach.webp）

- **提示词原文**：
  > E-commerce product photo of fresh ripe honey peaches with leaves, arranged in a rustic bamboo basket, soft daylight, light cream background, clean minimal composition, Chinese farm produce theme, high detail, no text, no logo
- **工具**：AI 图像生成（ImageGen）
- **生成时间**：2026-12-02 14:46:29
- **种子/追溯标识**：`peach-2026-002` / `E_commerce_product_photo_of_fr_2026-12-02T06-46-29.png`
- **人工修改**：转 WebP（135 KB）；作为蜜桃主图与“新鲜果蔬”分类缩略图复用

## 3. 商品图（products/tea.webp）

- **提示词原文**：
  > E-commerce product photo of Chinese mountain cloud tea leaves in a ceramic tea bowl and loose green tea leaves, soft morning light, light cream background, clean minimal composition, no text, no logo
- **工具**：AI 图像生成（ImageGen）
- **生成时间**：2026-12-02 14:46:51
- **种子/追溯标识**：`tea-2026-003` / `E_commerce_product_photo_of_Ch_2026-12-02T06-46-51.png`
- **人工修改**：转 WebP（94 KB）；作为“土特产品”分类缩略图复用

## 4. 商品图（products/rice.webp）

- **提示词原文**：
  > E-commerce product photo of a cloth sack of fresh fragrant Wuchang rice grains with a small white bowl of uncooked rice, warm natural light, light cream background, clean minimal composition, no text, no logo
- **工具**：AI 图像生成（ImageGen）
- **生成时间**：2026-12-02 14:47:41
- **种子/追溯标识**：`rice-2026-004` / `E_commerce_product_photo_of_a__2026-12-02T06-47-41.png`
- **人工修改**：转 WebP（114 KB）；作为“粮油米面”分类缩略图复用

## 5. 商品图（products/honey.webp）

- **提示词原文**：
  > E-commerce product photo of a glass jar of golden raw mountain honey with honeycomb and a wooden dipper, soft sunlight, light cream background, clean minimal composition, no text, no logo
- **工具**：AI 图像生成（ImageGen）
- **生成时间**：2026-12-02 14:48:32
- **种子/追溯标识**：`honey-2026-005` / `E_commerce_product_photo_of_a__2026-12-02T06-48-32.png`
- **人工修改**：转 WebP（71 KB）

## 6. 商品图（products/grape.webp）

- **提示词原文**：
  > E-commerce product photo of shiny green Shine Muscat grapes with a few leaves, small cluster on light cream background, soft daylight, clean minimal composition, no text, no logo
- **工具**：AI 图像生成（ImageGen）
- **生成时间**：2026-12-02 14:49:03
- **种子/追溯标识**：`grape-2026-006` / `E_commerce_product_photo_of_sh_2026-12-02T06-49-03.png`
- **人工修改**：转 WebP（70 KB）

## 7. 商品图（products/oil.webp）

- **提示词原文**：
  > E-commerce product photo of a clear bottle of traditional cold-pressed rapeseed cooking oil with yellow rapeseed flowers beside it, light cream background, soft natural light, clean minimal composition, no text, no logo
- **工具**：AI 图像生成（ImageGen）
- **生成时间**：2026-12-02 14:49:25
- **种子/追溯标识**：`oil-2026-007` / `E_commerce_product_photo_of_a__2026-12-02T06-49-25.png`
- **人工修改**：转 WebP（76 KB）

## 8. 宣传短片（videos/orchard-promo.mp4）

- **提示词原文**：
  > A gentle cinematic 5-second shot of a sunny Chinese countryside orchard at golden hour: soft camera push-in over terraced fruit trees, baskets of fresh peaches and tea leaves in the foreground, leaves swaying slightly in the breeze, warm harvest atmosphere, realistic, no text, no logo
- **首帧参考图**：`assets/generated/Wide_banner_image_for_a_Chines_2026-12-02T06-46-06.png`
- **工具**：AI 视频生成（VideoGen，图生视频）
- **生成时间**：2026-12-02 14:52:14
- **种子/追溯标识**：`orchard-2026-008` / 原始文件 `A_gentle_cinematic_5_second_sh_2026-12-02T06-52-14.mp4`
- **格式**：MP4（H.264，5 秒，1.9 MB）
- **人工修改**：重命名为 `orchard-promo.mp4`；在移动端首页素材区添加可见“AI 生成视频”标识

---

## 格式与压缩记录

| 类型 | 目标格式 | 参数 | 执行方式 |
|---|---|---|---|
| 图片 | WebP | quality 78 / 75，method 6 | Pillow 批量转换，见 `docs/evidence/asset-conversion.txt` |
| 视频 | MP4 (H.264) | 5 秒，原生生成格式 | AI 工具直接输出，无需二次转码 |

## 人工审核结论

- 所有图片无文字、无第三方 Logo，未出现真实人物肖像与医疗功效描述；
- 内容符合“农产品展示”主题，无虚假宣传；
- 均已在前端页面添加可见“AI 生成”标识，可追溯记录完整，准予集成。
