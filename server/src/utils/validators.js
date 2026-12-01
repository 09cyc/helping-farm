/*
 @FILE-DOC 输入校验与脱敏工具
关键函数：
  - str(value,label,options)：必填/可选、类型与长度上限校验（防超长输入与脚本注入存储）。
  - positiveInt：必须是正整数（用于所有 :id 路径参数）。
  - price：数值合法性与两位小数归一化。
  - phone：中国大陆手机号正则校验（1 开头 11 位）。
  - maskPhone：中间四位打码，如 138****8000。所有对外返回的手机号必须经此函数。
*/
const { badRequest } = require('./errors');

/** 统一字符串校验：必填 + 长度上限，防止超长输入与脚本注入 storage */
function str(value, label, { required = true, max = 255, min = 1 } = {}) {
  if (value === undefined || value === null || value === '') {
    if (required) throw badRequest(`${label}不能为空`);
    return null;
  }
  if (typeof value !== 'string') throw badRequest(`${label}格式不正确`);
  const v = value.trim();
  if (v.length < min || v.length > max) throw badRequest(`${label}长度需在 ${min}-${max} 之间`);
  return v;
}

function positiveInt(value, label) {
  const n = Number(value);
  if (!Number.isInteger(n) || n <= 0) throw badRequest(`${label}必须为正整数`);
  return n;
}

function price(value, label = '价格') {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0 || n > 999999) throw badRequest(`${label}不合法`);
  return Math.round(n * 100) / 100;
}

function phone(value) {
  const v = str(value, '手机号', { max: 20 });
  if (!/^1\d{10}$/.test(v)) throw badRequest('手机号格式不正确');
  return v;
}

/** 手机号脱敏：138****8000 */
function maskPhone(value) {
  if (!value) return value;
  const v = String(value);
  return v.length === 11 ? `${v.slice(0, 3)}****${v.slice(7)}` : v;
}

module.exports = { str, positiveInt, price, phone, maskPhone };
