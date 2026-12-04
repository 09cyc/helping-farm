<!--
 @FILE-DOC 分类管理页
关键方法：load 列表、openCreate/openEdit 弹窗、save 提交、remove 删除。
分类是商品的上级维度，删除前需确保无关联商品（后端有外键约束时由数据库拦截）。
-->
<template>
  <div class="page">
    <div class="card">
      <div class="toolbar"><el-button type="success" @click="openCreate">新增分类</el-button></div>
      <el-table :data="list" stripe>
        <el-table-column prop="id" label="ID" width="70" />
        <el-table-column prop="name" label="分类名称" />
        <el-table-column prop="description" label="描述" />
        <el-table-column prop="sort_order" label="排序" width="80" />
        <el-table-column label="操作" width="150">
          <template #default="{ row }">
            <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
            <el-button link type="danger" @click="remove(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <el-dialog v-model="dialog" :title="form.id ? '编辑分类' : '新增分类'" width="480px">
      <el-form :model="form" label-width="80px">
        <el-form-item label="名称"><el-input v-model="form.name" maxlength="50" /></el-form-item>
        <el-form-item label="描述"><el-input v-model="form.description" maxlength="255" /></el-form-item>
        <el-form-item label="图片"><el-input v-model="form.image" placeholder="/static/categories/xxx.webp" /></el-form-item>
        <el-form-item label="排序"><el-input-number v-model="form.sortOrder" :min="0" /></el-form-item>
      </el-form>
      <template #footer><el-button @click="dialog=false">取消</el-button><el-button type="primary" @click="save">保存</el-button></template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { api } from '../api';
const list = ref([]);
const dialog = ref(false);
const form = ref({ id: null, name: '', description: '', image: '', sortOrder: 0 });
async function load() { list.value = (await api.categories()).list; }
function openCreate() { form.value = { id: null, name: '', description: '', image: '', sortOrder: 0 }; dialog.value = true; }
function openEdit(row) {
  form.value = { id: row.id, name: row.name, description: row.description, image: row.image, sortOrder: row.sort_order };
  dialog.value = true;
}
async function save() {
  if (form.value.id) await api.updateCategory(form.value.id, form.value);
  else await api.createCategory(form.value);
  ElMessage.success('保存成功'); dialog.value = false; load();
}
async function remove(row) {
  await ElMessageBox.confirm(`确定删除分类「${row.name}」？`, '提示', { type: 'warning' });
  await api.deleteCategory(row.id); ElMessage.success('已删除'); load();
}
onMounted(load);
</script>
