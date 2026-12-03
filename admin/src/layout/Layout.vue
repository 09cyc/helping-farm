<!--
 @FILE-DOC PC 管理端后台布局
结构：左侧 el-menu 侧边栏（菜单项由 router 的 children + meta.title 动态生成）+ 顶部面包屑与管理员信息 + 右侧 router-view 内容区。
关键方法：logout() 清除本地 token/user 并跳回 /login。
-->
<template>
  <el-container style="height: 100vh">
    <el-aside width="220px" style="background:#14532d">
      <div class="brand">
        <div class="logo">助</div>
        <div><strong>助农优选</strong><small>乡村振兴管理平台</small></div>
      </div>
      <el-menu :default-active="route.path" router background-color="#14532d" text-color="#d1fae5"
        active-text-color="#fbbf24" style="border:none">
        <el-menu-item index="/dashboard"><el-icon><DataAnalysis /></el-icon>仪表盘</el-menu-item>
        <el-menu-item index="/products"><el-icon><Goods /></el-icon>商品管理</el-menu-item>
        <el-menu-item index="/categories"><el-icon><Files /></el-icon>分类管理</el-menu-item>
        <el-menu-item index="/orders"><el-icon><List /></el-icon>订单管理</el-menu-item>
        <el-menu-item index="/materials"><el-icon><Picture /></el-icon>AIGC 素材</el-menu-item>
        <el-menu-item index="/banners"><el-icon><PictureFilled /></el-icon>轮播图管理</el-menu-item>
        <el-menu-item index="/users"><el-icon><User /></el-icon>用户管理</el-menu-item>
      </el-menu>
      <div class="ai-note">AI 生成内容已标识</div>
    </el-aside>
    <el-container>
      <el-header class="header">
        <div class="crumb">{{ route.meta.title || '' }}</div>
        <div>
          <el-tag type="success" size="small">管理员</el-tag>
          <span class="admin-name">{{ user?.nickname || 'admin' }}</span>
          <el-button link type="primary" @click="logout">退出</el-button>
        </div>
      </el-header>
      <el-main style="background:#f5f7f6"><router-view /></el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
const route = useRoute();
const router = useRouter();
const user = computed(() => {
  try { return JSON.parse(localStorage.getItem('hf_user') || 'null'); } catch { return null; }
});
function logout() {
  localStorage.removeItem('hf_token');
  localStorage.removeItem('hf_user');
  router.push('/login');
}
</script>

<style scoped>
.brand { display:flex; align-items:center; gap:10px; color:#fff; padding:20px 16px; }
.brand .logo { width:38px; height:38px; border-radius:8px; background:#f59e0b; display:grid; place-items:center; font-weight:700; }
.brand strong { display:block; font-size:16px; }
.brand small { display:block; font-size:10px; color:#a7f3d0; }
.header { background:#fff; display:flex; align-items:center; justify-content:space-between;
  box-shadow:0 1px 6px rgba(0,0,0,.05); }
.crumb { font-size:16px; font-weight:600; }
.admin-name { margin:0 10px 0 8px; font-size:13px; color:#4b5563; }
.ai-note { position:absolute; bottom:16px; left:16px; color:#a7f3d0; font-size:11px; }
</style>
