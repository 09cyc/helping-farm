<!--
 @FILE-DOC 仪表盘页
职责：进入后台的首页，调用 api.overview() 展示 6 张统计卡（商品数/订单数/销售额/用户数/低库存预警/待处理订单），并展示 AIGC 素材合规说明。
-->
<template>
  <div class="page">
    <div class="stat-grid">
      <div class="stat-card"><div class="label">商品总数</div><div class="value">{{ data.products ?? '-' }}</div></div>
      <div class="stat-card"><div class="label">订单总数</div><div class="value">{{ data.orders ?? '-' }}</div></div>
      <div class="stat-card"><div class="label">销售总额 (¥)</div><div class="value">{{ data.sales ?? '-' }}</div></div>
      <div class="stat-card"><div class="label">注册用户</div><div class="value">{{ data.users ?? '-' }}</div></div>
    </div>
    <div class="card" style="margin-top:16px">
      <h3>运营提醒</h3>
      <el-alert type="warning" :closable="false" show-icon
        :title="`${data.lowStock ?? 0} 件商品库存低于 10，${data.pendingOrders ?? 0} 笔订单待处理`" />
      <p style="color:#6b7280;font-size:13px;line-height:1.8">
        本平台所有商品图片与首页 Banner 均由 AIGC 工具生成，已添加“AI 生成”标识；
        详细提示词与种子值见「AIGC 素材」页面及 docs/prompts.md。
      </p>
      <el-button type="success" @click="$router.push('/products')">前往商品管理</el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { api } from '../api';
const data = ref({});
onMounted(async () => { data.value = await api.overview(); });
</script>
