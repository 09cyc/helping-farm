<!--
 @FILE-DOC AIGC 素材管理页
关键方法：load 素材列表、save 登记新素材、remove 删除。
展示字段：素材名/类型/URL/提示词/工具/seed_value（追溯种子值）。
合规提示：页面说明所有素材均有可见 AI 标识，完整提示词与种子计算方式见 docs/prompts.md。
-->
<template>
  <div class="page">
    <div class="card">
      <div class="toolbar">
        <el-alert type="info" :closable="false" title="所有素材均需记录提示词、工具与种子值；界面展示时带可见 AI 生成标识。" />
        <el-button type="success" @click="dialog = true">登记素材</el-button>
      </div>
      <el-table :data="list" stripe>
        <el-table-column label="预览" width="110">
          <template #default="{ row }">
            <video v-if="row.type === 'video'" :src="row.url" width="80" height="56" controls muted />
            <img v-else class="product-thumb" :src="row.url" alt="素材预览" />
          </template>
        </el-table-column>
        <el-table-column prop="name" label="名称" min-width="160" />
        <el-table-column prop="type" label="类型" width="90" />
        <el-table-column prop="tool" label="生成工具" width="130" />
        <el-table-column prop="seed_value" label="种子值" width="140" />
        <el-table-column label="提示词" min-width="200">
          <template #default="{ row }"><span class="ellipsis">{{ row.prompt }}</span></template>
        </el-table-column>
        <el-table-column label="操作" width="80">
          <template #default="{ row }"><el-button link type="danger" @click="remove(row)">删除</el-button></template>
        </el-table-column>
      </el-table>
    </div>
    <el-dialog v-model="dialog" title="登记 AIGC 素材" width="560px">
      <el-form :model="form" label-width="90px">
        <el-form-item label="名称"><el-input v-model="form.name" /></el-form-item>
        <el-form-item label="类型">
          <el-select v-model="form.type" style="width:100%">
            <el-option label="图片" value="image" /><el-option label="视频" value="video" /><el-option label="音频" value="audio" />
          </el-select>
        </el-form-item>
        <el-form-item label="地址"><el-input v-model="form.url" placeholder="/static/..." /></el-form-item>
        <el-form-item label="工具"><el-input v-model="form.tool" /></el-form-item>
        <el-form-item label="种子值"><el-input v-model="form.seedValue" /></el-form-item>
        <el-form-item label="提示词"><el-input v-model="form.prompt" type="textarea" :rows="3" /></el-form-item>
      </el-form>
      <template #footer><el-button @click="dialog=false">取消</el-button><el-button type="primary" @click="save">保存</el-button></template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { api } from '../api';
const list = ref([]), dialog = ref(false);
const form = ref({ name: '', type: 'image', url: '', tool: 'AI 图像生成', seedValue: '', prompt: '' });
async function load() { list.value = (await api.materials()).list; }
async function save() {
  await api.createMaterial(form.value); ElMessage.success('已登记'); dialog.value = false; load();
}
async function remove(row) {
  await ElMessageBox.confirm(`确定删除素材「${row.name}」记录？`, '提示', { type: 'warning' });
  await api.deleteMaterial(row.id); ElMessage.success('已删除'); load();
}
onMounted(load);
</script>

<style scoped>
.ellipsis { display:inline-block; max-width:260px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
</style>
