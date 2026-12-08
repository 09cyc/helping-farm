<!--
 @FILE-DOC AIGC 素材列表页（备用入口）
职责：读取 /materials 展示素材名称/类型/预览/提示词/追溯种子。
注意：按最终交付要求，首页不再放置素材入口，素材追溯改由 docs/prompts.md 与 docs/素材来源与授权清单.md 向评审展示；本页面保留仅作为数据查看备用。
-->
<template>
  <view class="page">
    <view class="card">
      <view class="muted">本展廊展示项目使用的全部 AIGC 素材，每条均标注生成工具与种子值，且带可见 AI 标识。</view>
    </view>
    <view class="card material" v-for="m in materials" :key="m.id">
      <video v-if="m.type === 'video'" :src="staticBase + m.url" controls style="width:100%;height:180px" />
      <image v-else :src="staticBase + m.url" mode="aspectFill" style="width:100%;height:180px;border-radius:8px" />
      <text class="ai-badge badge">AI 生成{{ m.type === 'video' ? '视频' : '图片' }}</text>
      <view class="name">{{ m.name }}</view>
      <view class="muted">工具：{{ m.tool }}　追溯：{{ m.seed_value }}</view>
      <view class="muted prompt">提示词：{{ m.prompt }}</view>
    </view>
  </view>
</template>

<script>
import { api } from '../../common/api';
import { STATIC_BASE } from '../../common/config';
export default {
  data() { return { materials: [], staticBase: STATIC_BASE }; },
  async onLoad() {
    try { this.materials = (await api.materials()).list; } catch (e) { console.warn(e); }
  }
};
</script>

<style scoped>
.material { position:relative; }
.badge { position:absolute; right:22px; top:22px; background:rgba(255,255,255,.92); }
.name { font-weight:700; margin:10px 0 4px; }
.prompt { margin-top:6px; line-height:1.6; }
</style>
