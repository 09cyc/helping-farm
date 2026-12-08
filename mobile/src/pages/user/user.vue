<!--
 @FILE-DOC 个人中心页
职责：展示当前用户头像/昵称/脱敏手机号，提供订单入口、素材相关入口与登录/退出操作。
关键方法：onShow 刷新用户信息、go 跳转各功能页、toLogin 跳登录、logout 清除本地登录态。
退出后购物车/订单等需登录页面会由 requireLogin() 引导重新登录。
-->
<template>
  <view class="page">
    <view class="hero">
      <view class="avatar">{{ user.nickname ? user.nickname.slice(0, 1) : '客' }}</view>
      <view>
        <view class="nickname">{{ user.nickname || '未登录' }}</view>
        <view class="muted">{{ user.phone || '登录后享受完整服务' }}</view>
      </view>
      <view class="login-btn" @click="toLogin">{{ user.id ? '已登录' : '登录 / 注册' }}</view>
    </view>

    <view class="card links">
      <view class="link" @click="go('/pages/order/list')"><text>我的订单</text><text class="muted">›</text></view>
      <view class="link" @click="go('/pages/materials/list')"><text>AIGC 素材展廊</text><text class="muted">›</text></view>
      <view class="link" @click="go('/pages/product/detail?id=1')"><text>热门商品</text><text class="muted">›</text></view>
      <view class="link" @click="logout"><text>退出登录</text><text class="muted">›</text></view>
    </view>

    <view class="card">
      <view class="section-title">关于本项目</view>
      <view class="muted desc">乡村振兴助农商城 · 网页前端技术综合大作业。前后端均在本地运行，商品图片与视频由 AIGC 生成并标注，仅供教学演示。</view>
    </view>
  </view>
</template>

<script>
export default {
  data() { return { user: {} }; },
  onShow() {
    try { this.user = uni.getStorageSync('hf_user') || {}; } catch (e) { this.user = {}; }
  },
  methods: {
    go(url) { uni.navigateTo({ url: url.startsWith('/') ? url : '/' + url }); },
    toLogin() { if (!this.user.id) uni.navigateTo({ url: '/pages/auth/login' }); },
    logout() {
      uni.removeStorageSync('hf_token');
      uni.removeStorageSync('hf_user');
      this.user = {};
      uni.showToast({ title: '已退出', icon: 'success' });
    }
  }
};
</script>

<style scoped>
.hero { display:flex; align-items:center; gap:14px; background:linear-gradient(135deg,#dcfce7,#fef3c7);
  padding:26px 18px; }
.avatar { width:56px; height:56px; border-radius:50%; background:#16a34a; color:#fff; display:grid;
  place-items:center; font-size:24px; font-weight:700; }
.nickname { font-size:18px; font-weight:700; margin-bottom:4px; }
.login-btn { margin-left:auto; font-size:12px; background:#16a34a; color:#fff; padding:6px 12px; border-radius:16px; }
.links { padding:4px 14px; }
.link { display:flex; justify-content:space-between; padding:14px 0; border-bottom:1px solid #f3f4f6; font-size:14px; }
.link:last-child { border-bottom:none; }
.section-title { font-weight:700; margin-bottom:10px; }
.desc { line-height:1.8; }
</style>
