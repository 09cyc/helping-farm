<!--
 @FILE-DOC 我的订单页
职责：按状态标签（全部/待付款/待发货/已完成等）展示当前用户订单，点击进入详情。
关键方法：onShow 刷新列表、choose 切换状态、load 调 api.orders、label 把英文状态转中文。
-->
<template>
  <view class="page">
    <view class="tabs">
      <text v-for="t in tabs" :key="t.value" :class="['tab', status === t.value ? 'active' : '']"
        @click="choose(t.value)">{{ t.label }}</text>
    </view>
    <view class="card order" v-for="o in orders" :key="o.id" @click="detail(o.id)">
      <view class="order-head">
        <text class="muted">订单号 {{ o.order_no }}</text>
        <text :class="['status', 's-' + o.status]">{{ label(o.status) }}</text>
      </view>
      <view class="order-body">
        <text class="muted">{{ o.created_at }}</text>
        <text class="price">¥{{ o.total_amount }}</text>
      </view>
      <view class="muted">收货人 {{ o.receiver_name }} · {{ o.receiver_phone }}</view>
    </view>
    <view v-if="!orders.length" class="muted" style="text-align:center;padding:30px">暂无订单</view>
  </view>
</template>

<script>
import { api, requireLogin } from '../../common/api';
export default {
  data() { return {
    tabs: [
      { value: '', label: '全部' }, { value: 'paid', label: '待发货' },
      { value: 'shipped', label: '已发货' }, { value: 'completed', label: '已完成' }
    ],
    status: '', orders: []
  }; },
  onShow() { if (requireLogin()) this.load(); },
  methods: {
    async choose(s) { this.status = s; await this.load(); },
    async load() {
      try {
        const params = { page: 1, pageSize: 50 };
        if (this.status) params.status = this.status;
        this.orders = (await api.orders(params)).list;
      } catch (e) { console.warn(e); }
    },
    label(s) { return { pending: '待支付', paid: '待发货', shipped: '已发货', completed: '已完成', cancelled: '已取消' }[s] || s; },
    detail(id) { uni.navigateTo({ url: '/pages/order/detail?id=' + id }); }
  }
};
</script>

<style scoped>
.tabs { display:flex; gap:6px; padding:12px; }
.tab { padding:6px 14px; background:#fff; border-radius:18px; font-size:13px; color:#4b5563; }
.tab.active { background:#16a34a; color:#fff; }
.order { margin:0 12px 10px; }
.order-head, .order-body { display:flex; justify-content:space-between; align-items:center; margin-bottom:6px; }
.status { font-size:12px; color:#16a34a; }
.s-cancelled { color:#9ca3af; }
.s-pending { color:#f59e0b; }
</style>
