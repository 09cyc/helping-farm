/*
 @FILE-DOC 购物车控制器（HTTP 层）
关键函数：list、add、update、remove、clear。
职责：用 validators 校验参数 → 调 cart.model → 用 success() 组装响应。
add 时先查商品是否存在与库存，避免加入已下架/库存不足商品。
*/
const cartModel = require('../models/cart.model');
const productModel = require('../models/product.model');
const { success } = require('../utils/response');
const { badRequest, notFound, conflict } = require('../utils/errors');
const { positiveInt } = require('../utils/validators');

async function list(req, res) {
  const list = await cartModel.list(req.user.id);
  const total = list.reduce((sum, item) => sum + Number(item.subtotal), 0);
  return success(res, { list, total: Math.round(total * 100) / 100 });
}

async function add(req, res) {
  const productId = positiveInt(req.body.productId, '商品ID');
  const quantity = positiveInt(req.body.quantity, '数量');
  if (quantity > 99) throw badRequest('单次最多加购 99 件');
  const product = await productModel.findById(productId);
  if (!product || product.status !== 1) throw notFound('商品不存在或已下架');
  const existing = await cartModel.findItem(req.user.id, productId);
  if ((existing ? existing.quantity : 0) + quantity > product.stock) throw conflict('库存不足');
  await cartModel.add(req.user.id, productId, quantity);
  return success(res, null, '已加入购物车', 201);
}

async function update(req, res) {
  const id = positiveInt(req.params.id, '购物车项ID');
  const quantity = positiveInt(req.body.quantity, '数量');
  if (quantity > 99) throw badRequest('数量不能超过 99');
  await cartModel.updateQuantity(id, req.user.id, quantity);
  return success(res, null, '已更新');
}

async function remove(req, res) {
  await cartModel.remove(positiveInt(req.params.id, '购物车项ID'), req.user.id);
  return success(res, null, '已删除');
}

async function clear(req, res) {
  await cartModel.clear(req.user.id);
  return success(res, null, '已清空');
}

module.exports = { list, add, update, remove, clear };
