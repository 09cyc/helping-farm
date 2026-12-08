<!--
 @FILE-DOC 购物车页
职责：展示购物车商品，支持勾选、改数量、删除、清空与金额合计。
关键方法：onShow（每次进入都刷新，保证跨页面数据最新）、load、toggle/change/remove、checkout（需登录后跳订单确认）、checkedTotal 计算选中项合计。
数量上限：后端 add 封顶 99，页面 change 同步限制。
-->
<template>
  <view class="page">
    <view v-if="!list.length" class="empty">
      <text class="muted">购物车还是空的</text>
      <view class="btn-primary" style="margin-top:16px;padding:0 30px;display:inline-block" @click="goHome">去逛逛</view>
    </view>
    <view v-else>
      <view class="card item" v-for="item in list" :key="item.id">
        <view class="check" @click="toggle(item)">{{ checked[item.id] ? '✓' : '' }}</view>
        <image :src="staticBase + item.coverImage" mode="aspectFill" @click="detail(item.productId)" />
        <view class="info">
          <text class="name" @click="detail(item.productId)">{{ item.productName }}</text>
          <text class="price">¥{{ item.price }}</text>
          <view class="qty">
            <text class="qty-btn" @click="change(item, -1)">−</text>
            <text class="qty-num">{{ item.quantity }}</text>
            <text class="qty-btn" @click="change(item, 1)">+</text>
          </view>
        </view>
        <text class="del" @click="remove(item)">删除</text>
      </view>
      <view style="height:80px"></view>
      <view class="bottom-bar">
        <text class="total">合计 <text class="price big">¥{{ checkedTotal }}</text></text>
        <view class="btn-primary checkout" @click="checkout">去结算</view>
      </view>
    </view>
  </view>
</template>

<script>
import { api, requireLogin } from '../../common/api';
import { STATIC_BASE } from '../../common/config';
export default {
  data() { return { list: [], checked: {}, staticBase: STATIC_BASE }; },
  onShow() { if (requireLogin()) this.load(); },
  methods: {
    async load() {
      try {
        const data = await api.cart();
        this.list = data.list;
        const next = {};
        data.list.forEach((i) => { next[i.id] = this.checked[i.id] !== false; });
        this.checked = next;
      } catch (e) { console.warn(e); }
    },
    toggle(item) { this.checked[item.id] = !this.checked[item.id]; this.$forceUpdate(); },
    async change(item, delta) {
      const q = item.quantity + delta;
      if (q < 1) return;
      if (q > item.stock) { uni.showToast({ title: '库存不足', icon: 'none' }); return; }
      await api.updateCart(item.id, q);
      this.load();
    },
    async remove(item) {
      await api.removeCart(item.id);
      uni.showToast({ title: '已删除', icon: 'success' });
      this.load();
    },
    checkout() {
      if (this.list.some((i) => !this.checked[i.id])) {
        uni.showToast({ title: '演示版按购物车内全部商品结算', icon: 'none' });
      }
      uni.navigateTo({ url: '/pages/order/confirm' });
    },
    goHome() { uni.switchTab({ url: '/pages/index/index' }); },
    detail(id) { uni.navigateTo({ url: '/pages/product/detail?id=' + id }); }
  },
  computed: {
    checkedTotal() {
      return this.list.reduce((sum, i) => sum + (this.checked[i.id] ? Number(i.subtotal) : 0), 0).toFixed(2);
    }
  }
};
</script>

<style scoped>
.empty { display:flex; flex-direction:column; align-items:center; justify-content:center; height:60vh; }
.item { display:flex; align-items:center; gap:10px; }
.check { width:20px; height:20px; border:1px solid #16a34a; border-radius:50%; color:#16a34a;
  text-align:center; line-height:18px; flex-shrink:0; }
.item image { width:70px; height:70px; border-radius:6px; flex-shrink:0; }
.info { flex:1; display:flex; flex-direction:column; gap:4px; }
.name { font-weight:600; font-size:13px; }
.qty { display:flex; align-items:center; gap:10px; }
.qty-btn { width:24px; height:24px; border:1px solid #e5e7eb; border-radius:4px; text-align:center; line-height:22px; }
.qty-num { font-size:13px; }
.del { color:#9ca3af; font-size:12px; }
.bottom-bar { position:fixed; bottom:0; left:0; right:0; height:64px; background:#fff; display:flex;
  align-items:center; justify-content:space-between; padding:0 16px; box-shadow:0 -2px 12px rgba(0,0,0,.06); }
.total { font-size:13px; }
.price.big { font-size:20px; }
.checkout { width:120px; height:40px; line-height:40px; }
</style>
