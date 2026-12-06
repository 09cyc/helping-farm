<!--
 @FILE-DOC 移动端首页
结构：
  - 顶部 Banner 轮播：读取 /banners（只含上架的），带「AI 生成」角标；
  - 四个分类入口：新鲜果蔬/粮油米面/土特产品 跳分类页并选中对应分类，第四个「全部商品」跳分类页展示全部；
  - 「产地好物」商品网格：分页加载 /products，可下拉刷新、上拉加载更多。
关键方法：loadBanners、loadProducts(append)、goCategory、goAllProducts、navigate。
注意：商品卡片上的「AI 生成」角标对应后端 is_ai_generated 字段。
-->
<template>
  <view class="page">
    <!-- AI 生成素材轮播 -->
    <swiper class="banner" indicator-dots autoplay circular :interval="3500">
      <swiper-item v-for="b in banners" :key="b.id">
        <image class="banner-img" :src="staticBase + b.image_url" mode="aspectFill" />
        <view class="banner-title">{{ b.title }}</view>
        <text class="ai-badge banner-ai">AI 生成</text>
      </swiper-item>
      <swiper-item v-if="!banners.length">
        <view class="banner-fallback">助农优选 · 产地直供</view>
      </swiper-item>
    </swiper>

    <view class="entry-row">
      <view class="entry" @click="goCategory">
        <image :src="staticBase + '/static/categories/fruit.webp'" mode="aspectFill" />
        <text>新鲜果蔬</text>
      </view>
      <view class="entry" @click="goCategory">
        <image :src="staticBase + '/static/categories/grain.webp'" mode="aspectFill" />
        <text>粮油米面</text>
      </view>
      <view class="entry" @click="goCategory">
        <image :src="staticBase + '/static/categories/specialty.webp'" mode="aspectFill" />
        <text>土特产品</text>
      </view>
      <view class="entry" @click="goAllProducts">
        <view class="all-icon"><view class="all-dot"></view><view class="all-dot"></view><view class="all-dot"></view><view class="all-dot"></view></view>
        <text>全部商品</text>
      </view>
    </view>

    <view class="section-head">
      <text class="section-title">产地好物</text>
      <text class="muted">共 {{ total }} 件</text>
    </view>
    <view class="goods-grid">
      <view class="goods" v-for="p in products" :key="p.id" @click="navigate('/pages/product/detail?id=' + p.id)">
        <image :src="staticBase + p.cover_image" mode="aspectFill" />
        <text class="ai-badge goods-ai">AI 生成</text>
        <text class="goods-name">{{ p.name }}</text>
        <text class="muted">{{ p.subtitle }}</text>
        <text class="price">¥{{ p.price }}</text>
      </view>
    </view>
    <view class="muted" style="text-align:center;margin:20px 0">— 已经到底啦 —</view>
  </view>
</template>

<script>
import { api } from '../../common/api';
import { STATIC_BASE } from '../../common/config';

export default {
  data() { return { banners: [], products: [], total: 0, page: 1, staticBase: STATIC_BASE }; },
  async onLoad() {
    this.loadBanners();
    this.loadProducts();
  },
  async onPullDownRefresh() {
    this.page = 1;
    await Promise.all([this.loadBanners(), this.loadProducts()]);
    uni.stopPullDownRefresh();
  },
  async onReachBottom() {
    if (this.products.length < this.total) { this.page += 1; await this.loadProducts(true); }
  },
  methods: {
    async loadBanners() {
      try { this.banners = (await api.banners()).list; } catch (e) { console.warn(e); }
    },
    async loadProducts(append = false) {
      try {
        const data = await api.products({ page: this.page, pageSize: 10 });
        this.products = append ? this.products.concat(data.list) : data.list;
        this.total = data.total;
      } catch (e) { console.warn(e); }
    },
    navigate(url) { uni.navigateTo({ url }); },
    goCategory() { uni.setStorageSync('hf_all_products', false); uni.switchTab({ url: '/pages/category/category' }); },
    goAllProducts() { uni.setStorageSync('hf_all_products', true); uni.switchTab({ url: '/pages/category/category' }); }
  }
};
</script>

<style scoped>
.page { padding-bottom: 20px; }
.banner { height: 190px; margin: 10px 12px; border-radius: 12px; overflow: hidden; position: relative; background:#dcfce7; }
.banner-img { width: 100%; height: 100%; }
.banner-title { position:absolute; left:16px; bottom:22px; color:#fff; font-size:20px; font-weight:700;
  text-shadow:0 2px 8px rgba(0,0,0,.5); }
.banner-ai { position:absolute; right:12px; top:12px; background:rgba(255,255,255,.9); }
.banner-fallback { display:grid; place-items:center; height:100%; color:#166534; font-size:22px; font-weight:700; }
.entry-row { display:flex; justify-content:space-around; padding:8px 6px 14px; }
.entry { display:flex; flex-direction:column; align-items:center; font-size:12px; gap:6px; }
.entry image { width:56px; height:56px; border-radius:12px; }
.all-icon { width:56px; height:56px; border-radius:12px; background:#dcfce7; display:grid;
  grid-template-columns:1fr 1fr; grid-template-rows:1fr 1fr; gap:4px; padding:9px; box-sizing:border-box; }
.all-dot { background:#16a34a; border-radius:3px; }
.section-head { display:flex; justify-content:space-between; align-items:center; margin:4px 14px 10px; }
.section-title { font-size:17px; font-weight:700; color:#166534; }
.goods-grid { display:grid; grid-template-columns:1fr 1fr; gap:10px; padding:0 12px; }
.goods { background:#fff; border-radius:8px; padding:8px; position:relative; box-shadow:0 2px 12px rgba(0,0,0,.06); }
.goods image { width:100%; height:140px; border-radius:6px; }
.goods-ai { position:absolute; left:14px; top:14px; background:rgba(255,255,255,.92); }
.goods-name { display:block; font-weight:600; margin-top:6px; font-size:14px; }
.goods .muted { display:block; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.goods .price { display:block; margin-top:4px; }
</style>
