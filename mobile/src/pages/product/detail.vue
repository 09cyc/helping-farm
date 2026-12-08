<!--
 @FILE-DOC 商品详情页
职责：展示商品大图（含 AI 角标）、价格/原价、库存/销量、图文描述，底部操作栏。
关键方法：onLoad 读取 id 并调 api.product；addCart 加入购物车（需登录）；buyNow 写入购物车后跳订单确认页；goCart 跳转购物车。
-->
<template>
  <view class="page">
    <view v-if="product.id">
      <swiper class="gallery" indicator-dots circular>
        <swiper-item v-for="(img, i) in images" :key="i">
          <image :src="img" mode="aspectFill" class="gallery-img" />
        </swiper-item>
      </swiper>
      <view class="card">
        <view class="price-row">
          <text class="price big">¥{{ product.price }}</text>
          <text class="muted line-through" v-if="product.original_price">¥{{ product.original_price }}</text>
          <text class="ai-badge">AI 生成素材</text>
        </view>
        <view class="title">{{ product.name }}</view>
        <view class="muted">{{ product.subtitle }}</view>
        <view class="meta">库存 {{ product.stock }} · 已售 {{ product.sales }} · {{ product.category_name }}</view>
      </view>
      <view class="card">
        <view class="section-title">商品详情</view>
        <view class="desc">{{ product.description }}</view>
        <view class="muted disclaimer">本商品图片由 AI 生成，仅用于课程演示，不代表真实在售商品。</view>
      </view>
      <view style="height:70px"></view>
      <view class="bottom-bar">
        <view class="bar-icon" @click="goCart">
          <text class="icon">≡</text><text class="muted">购物车</text>
        </view>
        <view class="btn-add" @click="addCart">加入购物车</view>
        <view class="btn-primary buy" @click="buyNow">立即购买</view>
      </view>
    </view>
    <view v-else class="muted" style="text-align:center;padding:40px">加载中...</view>
  </view>
</template>

<script>
import { api, requireLogin } from '../../common/api';
import { STATIC_BASE } from '../../common/config';
export default {
  data() { return { product: {}, images: [], staticBase: STATIC_BASE }; },
  async onLoad(options) {
    try {
      const data = await api.product(options.id);
      this.product = data.product;
      let imgs = data.product.images;
      if (typeof imgs === 'string') { try { imgs = JSON.parse(imgs); } catch (e) { imgs = []; } }
      this.images = (imgs && imgs.length ? imgs : [data.product.cover_image]).map(
        (u) => (u && u.startsWith('http') ? u : this.staticBase + u)
      );
    } catch (e) { console.warn(e); }
  },
  methods: {
    goCart() { uni.switchTab({ url: '/pages/cart/cart' }); },
    async addCart() {
      if (!requireLogin()) return;
      await api.addCart({ productId: this.product.id, quantity: 1 });
      uni.showToast({ title: '已加入购物车', icon: 'success' });
    },
    async buyNow() {
      if (!requireLogin()) return;
      await api.addCart({ productId: this.product.id, quantity: 1 });
      uni.navigateTo({ url: '/pages/order/confirm' });
    }
  }
};
</script>

<style scoped>
.gallery { height: 300px; background:#fff; }
.gallery-img { width:100%; height:100%; }
.price-row { display:flex; align-items:baseline; gap:10px; }
.price.big { font-size:24px; }
.line-through { text-decoration:line-through; }
.title { font-size:18px; font-weight:700; margin:8px 0 4px; }
.meta { margin-top:10px; color:#6b7280; font-size:12px; }
.section-title { font-weight:700; margin-bottom:10px; }
.desc { line-height:1.8; color:#374151; }
.disclaimer { margin-top:10px; }
.bottom-bar { position:fixed; bottom:0; left:0; right:0; height:64px; background:#fff; display:flex;
  align-items:center; gap:10px; padding:8px 12px; box-shadow:0 -2px 12px rgba(0,0,0,.06); z-index:10; }
.bar-icon { display:flex; flex-direction:column; align-items:center; width:50px; font-size:11px; }
.icon { font-size:22px; }
.btn-add { flex:1; height:40px; line-height:40px; text-align:center; border:1px solid #16a34a;
  color:#16a34a; border-radius:20px; font-weight:600; }
.buy { flex:1; height:40px; line-height:40px; border-radius:20px; }
</style>
