/*
 @FILE-DOC 订单控制器（HTTP 层）
关键函数：
  - publicOrder：订单对外输出前统一处理，手机号同时覆盖 receiver_phone 与 receiverPhone 两个字段（修复过的真实缺陷：只改一个会漏脱敏）。
  - list：支持 all=1 时管理员看全部订单，否则只看自己的。
  - detail：先鉴权订单归属，再查明细，最后脱敏。
  - create：校验收货信息 → 调 order.model.createOrder（事务下单）。
  - updateStatus：管理员专用，校验状态白名单后流转。
*/
const orderModel = require('../models/order.model');
const { success } = require('../utils/response');
const { badRequest, notFound, forbidden } = require('../utils/errors');
const { str, positiveInt, phone, maskPhone } = require('../utils/validators');
const config = require('../config');

function publicOrder(order) {
  const masked = maskPhone(order.receiver_phone);
  return { ...order, receiver_phone: masked, receiverPhone: masked };
}

async function list(req, res) {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const pageSize = Math.min(Math.max(1, parseInt(req.query.pageSize, 10) || 10), config.maxPageSize);
  const isAdmin = req.user.role === 'admin' && req.query.all === '1';
  const filter = { userId: req.user.id, isAdmin, offset: (page - 1) * pageSize, pageSize, status: req.query.status || null };
  const [list, total] = await Promise.all([orderModel.list(filter), orderModel.count(filter)]);
  return success(res, { list: list.map(publicOrder), total, page, pageSize });
}

async function detail(req, res) {
  const order = await orderModel.findById(positiveInt(req.params.id, '订单ID'), req.user.id, req.user.role === 'admin');
  if (!order) throw notFound('订单不存在');
  const items = await orderModel.items(order.id);
  return success(res, { order: publicOrder(order), items });
}

async function create(req, res) {
  const receiver = {
    receiverName: str(req.body.receiverName, '收货人', { max: 50 }),
    receiverPhone: phone(req.body.receiverPhone),
    receiverAddress: str(req.body.receiverAddress, '收货地址', { max: 255 }),
    remark: str(req.body.remark, '备注', { required: false, max: 255 })
  };
  const order = await orderModel.createOrder(req.user.id, receiver);
  return success(res, { order }, '下单成功', 201);
}

async function updateStatus(req, res) {
  const id = positiveInt(req.params.id, '订单ID');
  const status = str(req.body.status, '订单状态', { max: 20 });
  if (!orderModel.allowedStatus.includes(status)) throw badRequest('订单状态不合法');
  const order = await orderModel.updateStatus(id, status);
  if (!order) throw notFound('订单不存在');
  return success(res, { order: publicOrder(order) }, '状态已更新');
}

module.exports = { list, detail, create, updateStatus };
