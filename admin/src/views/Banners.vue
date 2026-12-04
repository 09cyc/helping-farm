<!--
 @FILE-DOC 首页轮播图管理页
关键方法：load 列表、openCreate/openEdit 弹窗、save 提交、remove 删除。
可设置标题、图片 URL、跳转链接、排序值、上架状态（status=1 才会在移动端首页展示）。
-->
<template>
  <div class="page">
    <div class="card">
      <div class="toolbar"><el-button type="success" @click="openCreate">新增轮播</el-button></div>
      <el-table :data="list" stripe>
        <el-table-column label="图片" width="140">
          <template #default="{ row }"><img class="product-thumb" style="width:110px;height:60px" :src="row.image_url" alt="轮播图" /></template>
        </el-table-column>
        <el-table-column prop="title" label="标题" />
        <el-table-column label="状态" width="90">
          <template #default="{ row }"><el-tag :type="row.status ? 'success' : 'info'">{{ row.status ? '启用' : '停用' }}</el-tag></template>
        </el-table-column>
        <el-table-column prop="sort_order" label="排序" width="80" />
        <el-table-column label="操作" width="150">
          <template #default="{ row }">
            <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
            <el-button link type="danger" @click="remove(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <el-dialog v-model="dialog" :title="form.id ? '编辑轮播' : '新增轮播'" width="520px">
      <el-form :model="form" label-width="80px">
        <el-form-item label="标题"><el-input v-model="form.title" /></el-form-item>
        <el-form-item label="图片"><el-input v-model="form.imageUrl" placeholder="/static/banners/hero.webp" /></el-form-item>
        <el-form-item label="链接"><el-input v-model="form.link" /></el-form-item>
        <el-form-item label="排序"><el-input-number v-model="form.sortOrder" :min="0" /></el-form-item>
        <el-form-item label="启用"><el-switch v-model="form.statusBool" /></el-form-item>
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
const form = ref({ id: null, title: '', imageUrl: '', link: '', sortOrder: 0, statusBool: true });
async function load() { list.value = (await api.banners({ all: 1 })).list; }
function openCreate() { form.value = { id: null, title: '', imageUrl: '', link: '', sortOrder: 0, statusBool: true }; dialog.value = true; }
function openEdit(row) {
  form.value = { id: row.id, title: row.title, imageUrl: row.image_url, link: row.link,
    sortOrder: row.sort_order, statusBool: !!row.status };
  dialog.value = true;
}
async function save() {
  const payload = { title: form.value.title, imageUrl: form.value.imageUrl, link: form.value.link,
    sortOrder: form.value.sortOrder, status: form.value.statusBool ? 1 : 0 };
  if (form.value.id) await api.updateBanner(form.value.id, payload);
  else await api.createBanner(payload);
  ElMessage.success('保存成功'); dialog.value = false; load();
}
async function remove(row) {
  await ElMessageBox.confirm('确定删除该轮播图？', '提示', { type: 'warning' });
  await api.deleteBanner(row.id); ElMessage.success('已删除'); load();
}
onMounted(load);
</script>
