/*
 @FILE-DOC 商品/分类/素材/轮播 控制器合集（HTTP 层，文件较大）
按注释分四段：
  - 分类：categoryList / categoryCreate / categoryUpdate / categoryRemove
  - 商品：productList / productDetail / parseProductBody（统一解析并校验商品表单字段）/ productCreate / productUpdate / productRemove
  - 素材：materialList / materialCreate / materialRemove
  - 轮播：bannerList / bannerCreate / bannerUpdate / bannerRemove
分页：productList 用 config.maxPageSize 截断 pageSize，并区分「管理端看全部」与「移动端只看上架」。
*/
const categoryModel = require('../models/category.model');
const productModel = require('../models/product.model');
const materialModel = require('../models/material.model');
const bannerModel = require('../models/banner.model');
const { success } = require('../utils/response');
const { badRequest, notFound } = require('../utils/errors');
const { str, positiveInt, price } = require('../utils/validators');
const config = require('../config');

/* ---------------- 分类 ---------------- */
async function categoryList(req, res) {
  return success(res, { list: await categoryModel.list() });
}

async function categoryCreate(req, res) {
  const name = str(req.body.name, '分类名称', { max: 50 });
  const description = str(req.body.description, '分类描述', { required: false, max: 255 });
  const image = str(req.body.image, '分类图片', { required: false, max: 255 });
  const sortOrder = Number(req.body.sortOrder) || 0;
  return success(res, { category: await categoryModel.create({ name, description, image, sortOrder }) }, '创建成功', 201);
}

async function categoryUpdate(req, res) {
  const id = positiveInt(req.params.id, '分类ID');
  if (!await categoryModel.findById(id)) throw notFound('分类不存在');
  const name = str(req.body.name, '分类名称', { required: false, max: 50 });
  const description = str(req.body.description, '分类描述', { required: false, max: 255 });
  const image = str(req.body.image, '分类图片', { required: false, max: 255 });
  const sortOrder = req.body.sortOrder === undefined ? null : Number(req.body.sortOrder);
  return success(res, { category: await categoryModel.update(id, { name, description, image, sortOrder }) }, '更新成功');
}

async function categoryRemove(req, res) {
  const id = positiveInt(req.params.id, '分类ID');
  await categoryModel.remove(id);
  return success(res, null, '删除成功');
}

/* ---------------- 商品 ---------------- */
async function productList(req, res) {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const pageSize = Math.min(Math.max(1, parseInt(req.query.pageSize, 10) || 10), config.maxPageSize);
  const categoryId = req.query.categoryId ? positiveInt(req.query.categoryId, '分类ID') : null;
  const keyword = req.query.keyword ? str(req.query.keyword, '关键词', { max: 50 }) : null;
  const status = req.query.status === undefined ? null : Number(req.query.status);
  const isAdminList = req.query.all === '1' && req.user && req.user.role === 'admin';
  const filter = {
    offset: (page - 1) * pageSize,
    pageSize,
    categoryId,
    keyword,
    status: isAdminList ? status : null,
    onlyOnSale: !isAdminList
  };
  const [list, total] = await Promise.all([productModel.list(filter), productModel.count(filter)]);
  return success(res, { list, total, page, pageSize });
}

async function productDetail(req, res) {
  const product = await productModel.findById(positiveInt(req.params.id, '商品ID'));
  if (!product) throw notFound('商品不存在');
  if (product.images) {
    try { product.images = JSON.parse(product.images); } catch { product.images = []; }
  }
  return success(res, { product });
}

function parseProductBody(body) {
  const data = {
    categoryId: body.categoryId ? positiveInt(body.categoryId, '分类ID') : null,
    name: str(body.name, '商品名称', { max: 100 }),
    subtitle: str(body.subtitle, '副标题', { required: false, max: 200 }),
    price: price(body.price),
    originalPrice: body.originalPrice ? price(body.originalPrice, '原价') : null,
    stock: positiveInt(body.stock, '库存'),
    coverImage: str(body.coverImage, '封面图', { required: false, max: 255 }),
    description: str(body.description, '商品详情', { required: false, max: 5000 }),
    isAiGenerated: body.isAiGenerated !== 0 && body.isAiGenerated !== false,
    status: body.status === 0 ? 0 : 1
  };
  if (body.images !== undefined) {
    if (!Array.isArray(body.images) || body.images.length > 9) throw badRequest('图片最多 9 张');
    data.images = body.images.map((url) => str(url, '图片地址', { max: 255 }));
  }
  return data;
}

async function productCreate(req, res) {
  const product = await productModel.create(parseProductBody(req.body));
  return success(res, { product }, '创建成功', 201);
}

async function productUpdate(req, res) {
  const id = positiveInt(req.params.id, '商品ID');
  if (!await productModel.findById(id)) throw notFound('商品不存在');
  const product = await productModel.update(id, parseProductBody(req.body));
  return success(res, { product }, '更新成功');
}

async function productRemove(req, res) {
  await productModel.remove(positiveInt(req.params.id, '商品ID'));
  return success(res, null, '删除成功');
}

/* ---------------- AIGC 素材 ---------------- */
async function materialList(req, res) {
  return success(res, { list: await materialModel.list() });
}

async function materialCreate(req, res) {
  const name = str(req.body.name, '素材名称', { max: 100 });
  const url = str(req.body.url, '素材地址', { max: 255 });
  const type = ['image', 'video', 'audio'].includes(req.body.type) ? req.body.type : 'image';
  const prompt = str(req.body.prompt, '提示词', { required: false, max: 4000 });
  const tool = str(req.body.tool, '生成工具', { required: false, max: 50 });
  const seedValue = str(req.body.seedValue, '种子值', { required: false, max: 50 });
  return success(res, { material: await materialModel.create({ name, url, type, prompt, tool, seedValue }) }, '记录成功', 201);
}

async function materialRemove(req, res) {
  await materialModel.remove(positiveInt(req.params.id, '素材ID'));
  return success(res, null, '删除成功');
}

/* ---------------- 轮播 ---------------- */
async function bannerList(req, res) {
  const list = req.query.all === '1' && req.user && req.user.role === 'admin'
    ? await bannerModel.listAll() : await bannerModel.list();
  return success(res, { list });
}

async function bannerCreate(req, res) {
  const title = str(req.body.title, '标题', { max: 100 });
  const imageUrl = str(req.body.imageUrl, '图片地址', { max: 255 });
  const link = str(req.body.link, '跳转链接', { required: false, max: 255 });
  const data = { title, imageUrl, link, sortOrder: Number(req.body.sortOrder) || 0, status: req.body.status === 0 ? 0 : 1 };
  return success(res, { banner: await bannerModel.create(data) }, '创建成功', 201);
}

async function bannerUpdate(req, res) {
  const id = positiveInt(req.params.id, '轮播ID');
  const data = {
    title: str(req.body.title, '标题', { required: false, max: 100 }),
    imageUrl: str(req.body.imageUrl, '图片地址', { required: false, max: 255 }),
    link: str(req.body.link, '跳转链接', { required: false, max: 255 }),
    sortOrder: req.body.sortOrder === undefined ? null : Number(req.body.sortOrder),
    status: req.body.status === undefined ? null : (req.body.status ? 1 : 0)
  };
  return success(res, { banner: await bannerModel.update(id, data) }, '更新成功');
}

async function bannerRemove(req, res) {
  await bannerModel.remove(positiveInt(req.params.id, '轮播ID'));
  return success(res, null, '删除成功');
}

module.exports = {
  categoryList, categoryCreate, categoryUpdate, categoryRemove,
  productList, productDetail, productCreate, productUpdate, productRemove,
  materialList, materialCreate, materialRemove,
  bannerList, bannerCreate, bannerUpdate, bannerRemove
};
