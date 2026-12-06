<!--
 @FILE-DOC 分类浏览页
职责：顶部横向标签展示「全部商品」+ 后端分类列表，点击标签筛选该分类商品。
关键方法：onLoad 读取分类列表；若来自首页「全部商品」入口（storage 标记 hf_all_products）则 active=null 展示全部；choose(id) 切换标签；loadProducts 按 active 决定是否带 categoryId。
-->
<template>
  <view class="page">
    <view class="cat-tabs">
      <view :class="['cat-tab', active === null ? 'active' : '']" @click="choose(null)">全部商品</view>
      <view v-for="c in categories" :key="c.id"
        :class="['cat-tab', active === c.id ? 'active' : '']" @click="choose(c.id)">{{ c.name }}</view>
    </view>
    <view class="goods-grid">
      <view class="goods card" v-for="p in products" :key="p.id" @click="detail(p.id)">
        <image :src="staticBase + p.cover_image" mode="aspectFill" />
        <text class="ai-badge">AI 生成</text>
        <text class="goods-name">{{ p.name }}</text>
        <text class="muted">{{ p.subtitle }}</text>
        <text class="price">¥{{ p.price }}</text>
      </view>
    </view>
    <view v-if="!products.length" class="muted" style="text-align:center;padding:30px">暂无商品</view>
  </view>
</template>

<script>
import { api } from '../../common/api';
import { STATIC_BASE } from '../../common/config';
export default {
  data() { return { categories: [], active: null, products: [], staticBase: STATIC_BASE }; },
  async onLoad() {
    try { this.categories = (await api.categories()).list; } catch (e) { console.warn(e); }
    if (uni.getStorageSync('hf_all_products')) {
      this.active = null;
      uni.removeStorageSync('hf_all_products');
    } else if (this.categories.length) {
      this.active = this.categories[0].id;
    }
    await this.loadProducts();
  },
  methods: {
    async choose(id) { this.active = id; await this.loadProducts(); },
    async loadProducts() {
      try {
        const params = { page: 1, pageSize: 50 };
        if (this.active) params.categoryId = this.active;
        this.products = (await api.products(params)).list;
      } catch (e) { console.warn(e); }
    },
    detail(id) { uni.navigateTo({ url: '/pages/product/detail?id=' + id }); }
  }
};
</script>

<style scoped>
.cat-tabs { display:flex; gap:8px; padding:12px; overflow-x:auto; white-space:nowrap; }
.cat-tab { padding:8px 16px; background:#fff; border-radius:20px; color:#4b5563; font-size:13px; }
.cat-tab.active { background:#16a34a; color:#fff; font-weight:700; }
.goods-grid { display:grid; grid-template-columns:1fr 1fr; gap:10px; padding:0 12px; }
.goods { margin:0; position:relative; }
.goods image { width:100%; height:130px; border-radius:6px; }
.goods-name { display:block; font-weight:600; margin-top:6px; }
.goods .muted { display:block; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.goods .price { display:block; margin-top:4px; }
</style>
