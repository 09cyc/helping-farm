<!--
 @FILE-DOC 订单确认页
职责：展示收货信息表单与购物车合计，提交后调用 api.createOrder 下单。
关键方法：onShow 加载购物车；total 计算合计；submit 校验收货人/手机号/地址后提交，成功跳订单列表。
注意：下单在后端是事务操作（库存校验+扣减+订单快照+清空购物车），前端只负责收集参数。
-->
<template>
  <view class="page">
    <view class="card item" v-for="item in cart" :key="item.id">
      <image :src="staticBase + item.coverImage" mode="aspectFill" />
      <view class="info">
        <text class="name">{{ item.productName }}</text>
        <text class="muted">¥{{ item.price }} × {{ item.quantity }}</text>
      </view>
      <text class="price">¥{{ item.subtotal }}</text>
    </view>
    <view class="card">
      <view class="section-title">收货信息</view>
      <input class="field" v-model="form.receiverName" placeholder="收货人姓名" />
      <input class="field" v-model="form.receiverPhone" placeholder="手机号" type="number" maxlength="11" />
      <input class="field" v-model="form.receiverAddress" placeholder="详细收货地址" />
      <input class="field" v-model="form.remark" placeholder="备注（选填）" />
    </view>
    <view class="card total-row">
      <text>商品金额</text><text class="price">¥{{ total }}</text>
    </view>
    <view style="height:80px"></view>
    <view class="bottom-bar">
      <view class="muted">实付 <text class="price big">¥{{ total }}</text></view>
      <view class="btn-primary checkout" @click="submit">提交订单</view>
    </view>
  </view>
</template>

<script>
import { api, requireLogin } from '../../common/api';
import { STATIC_BASE } from '../../common/config';
export default {
  data() {
    return {
      cart: [], staticBase: STATIC_BASE,
      form: { receiverName: '', receiverPhone: '', receiverAddress: '', remark: '' }
    };
  },
  async onShow() {
    if (!requireLogin()) return;
    try { this.cart = (await api.cart()).list; } catch (e) { console.warn(e); }
    const user = uni.getStorageSync('hf_user');
    if (user && user.nickname) this.form.receiverName = user.nickname;
  },
  computed: { total() { return this.cart.reduce((s, i) => s + Number(i.subtotal), 0).toFixed(2); } },
  methods: {
    async submit() {
      if (!this.form.receiverName || !this.form.receiverPhone || !this.form.receiverAddress) {
        uni.showToast({ title: '请填写完整收货信息', icon: 'none' }); return;
      }
      try {
        const data = await api.createOrder(this.form);
        uni.showToast({ title: '下单成功', icon: 'success' });
        setTimeout(() => uni.redirectTo({ url: '/pages/order/detail?id=' + data.order.id }), 600);
      } catch (e) { console.warn(e); }
    }
  }
};
</script>

<style scoped>
.item { display:flex; align-items:center; gap:10px; }
.item image { width:64px; height:64px; border-radius:6px; }
.info { flex:1; display:flex; flex-direction:column; gap:4px; }
.name { font-size:13px; font-weight:600; }
.section-title { font-weight:700; margin-bottom:10px; }
.field { height:40px; border-bottom:1px solid #e5e7eb; margin-bottom:6px; font-size:14px; }
.total-row { display:flex; justify-content:space-between; }
.bottom-bar { position:fixed; bottom:0; left:0; right:0; height:64px; background:#fff; display:flex;
  align-items:center; justify-content:space-between; padding:0 16px; box-shadow:0 -2px 12px rgba(0,0,0,.06); }
.price.big { font-size:20px; }
.checkout { width:130px; height:40px; line-height:40px; }
</style>
