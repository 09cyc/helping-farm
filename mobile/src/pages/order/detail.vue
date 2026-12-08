<!--
 @FILE-DOC 订单详情页
职责：展示订单号、状态、金额、收货信息（脱敏）与商品明细快照。
关键方法：onLoad 调 api.order(id)；label 状态中文化。
注意：明细的商品名/图片/价格来自下单时快照，后续商品改价不影响历史订单。
-->
<template>
  <view class="page">
    <view class="card">
      <view class="row"><text class="muted">订单号</text><text>{{ order.order_no }}</text></view>
      <view class="row"><text class="muted">状态</text><text>{{ label(order.status) }}</text></view>
      <view class="row"><text class="muted">收货人</text><text>{{ order.receiver_name }}</text></view>
      <view class="row"><text class="muted">手机号</text><text>{{ order.receiver_phone }}</text></view>
      <view class="row"><text class="muted">地址</text><text>{{ order.receiver_address }}</text></view>
      <view class="row"><text class="muted">备注</text><text>{{ order.remark || '无' }}</text></view>
      <view class="row"><text class="muted">实付</text><text class="price">¥{{ order.total_amount }}</text></view>
    </view>
    <view class="card">
      <view class="section-title">商品明细</view>
      <view class="item" v-for="i in items" :key="i.id">
        <image :src="staticBase + i.product_image" mode="aspectFill" />
        <view class="info">
          <text class="name">{{ i.product_name }}</text>
          <text class="muted">¥{{ i.price }} × {{ i.quantity }}</text>
        </view>
        <text class="price">¥{{ i.subtotal }}</text>
      </view>
    </view>
  </view>
</template>

<script>
import { api, requireLogin } from '../../common/api';
import { STATIC_BASE } from '../../common/config';
export default {
  data() { return { order: {}, items: [], staticBase: STATIC_BASE }; },
  async onLoad(options) {
    if (!requireLogin()) return;
    try {
      const data = await api.order(options.id);
      this.order = data.order; this.items = data.items;
    } catch (e) { console.warn(e); }
  },
  methods: { label(s) { return { pending: '待支付', paid: '待发货', shipped: '已发货', completed: '已完成', cancelled: '已取消' }[s] || s; } }
};
</script>

<style scoped>
.row { display:flex; justify-content:space-between; padding:6px 0; font-size:13px; gap:12px; }
.section-title { font-weight:700; margin-bottom:10px; }
.item { display:flex; align-items:center; gap:10px; margin-bottom:10px; }
.item image { width:60px; height:60px; border-radius:6px; }
.info { flex:1; display:flex; flex-direction:column; gap:4px; }
.name { font-size:13px; font-weight:600; }
</style>
