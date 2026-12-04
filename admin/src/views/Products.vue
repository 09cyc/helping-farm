<!--
 @FILE-DOC 商品管理页
关键方法：
  - load()：分页拉取商品列表，支持关键词搜索与分类筛选。
  - openCreate/openEdit：打开新增/编辑弹窗；编辑回显时注意 coverImage/cover_image 字段映射。
  - save()：提交表单，新增调 api.createProduct，编辑调 api.updateProduct。
  - remove()：确认后删除商品。
AI 标识：列表中展示 is_ai_generated 状态，提示该商品图由 AI 生成。
-->
<template>
  <div class="page">
    <div class="card">
      <div class="toolbar">
        <el-input v-model="query.keyword" placeholder="搜索商品名称" clearable style="width:200px" @keyup.enter="load(1)" />
        <el-select v-model="query.categoryId" placeholder="全部分类" clearable style="width:160px">
          <el-option v-for="c in categories" :key="c.id" :label="c.name" :value="c.id" />
        </el-select>
        <el-button type="primary" @click="load(1)">搜索</el-button>
        <el-button type="success" @click="openCreate">新增商品</el-button>
      </div>
      <el-table :data="list" v-loading="loading" stripe>
        <el-table-column label="图片" width="80">
          <template #default="{ row }"><img class="product-thumb" :src="row.cover_image" alt="商品图" /></template>
        </el-table-column>
        <el-table-column prop="name" label="商品名称" min-width="150">
          <template #default="{ row }">{{ row.name }}<span v-if="row.is_ai_generated" class="ai-badge">AI 生成</span></template>
        </el-table-column>
        <el-table-column prop="category_name" label="分类" width="120" />
        <el-table-column label="价格" width="100"><template #default="{ row }">¥{{ row.price }}</template></el-table-column>
        <el-table-column prop="stock" label="库存" width="80" />
        <el-table-column label="状态" width="90">
          <template #default="{ row }"><el-tag :type="row.status ? 'success' : 'info'">{{ row.status ? '上架' : '下架' }}</el-tag></template>
        </el-table-column>
        <el-table-column label="操作" width="160">
          <template #default="{ row }">
            <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
            <el-button link type="danger" @click="remove(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="pagination">
        <el-pagination background layout="prev, pager, next" :total="total" :page-size="query.pageSize"
          :current-page="query.page" @current-change="load" />
      </div>
    </div>

    <el-dialog v-model="dialog" :title="form.id ? '编辑商品' : '新增商品'" width="620px">
      <el-form :model="form" label-width="80px">
        <el-form-item label="名称"><el-input v-model="form.name" maxlength="100" /></el-form-item>
        <el-form-item label="副标题"><el-input v-model="form.subtitle" maxlength="200" /></el-form-item>
        <el-form-item label="分类">
          <el-select v-model="form.categoryId" style="width:100%">
            <el-option v-for="c in categories" :key="c.id" :label="c.name" :value="c.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="现价"><el-input-number v-model="form.price" :min="0" :precision="2" /></el-form-item>
        <el-form-item label="原价"><el-input-number v-model="form.originalPrice" :min="0" :precision="2" /></el-form-item>
        <el-form-item label="库存"><el-input-number v-model="form.stock" :min="0" /></el-form-item>
        <el-form-item label="封面图"><el-input v-model="form.coverImage" placeholder="/static/products/xxx.webp" /></el-form-item>
        <el-form-item label="详情"><el-input v-model="form.description" type="textarea" :rows="3" maxlength="5000" /></el-form-item>
        <el-form-item label="上架"><el-switch v-model="form.statusBool" /></el-form-item>
        <el-form-item label="AI素材"><el-switch v-model="form.isAiGenerated" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialog = false">取消</el-button>
        <el-button type="primary" @click="save">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { api } from '../api';

const list = ref([]), categories = ref([]), total = ref(0), loading = ref(false);
const query = ref({ page: 1, pageSize: 10, keyword: '', categoryId: null, all: 1 });
const dialog = ref(false);
const emptyForm = () => ({ id: null, name: '', subtitle: '', categoryId: null, price: 0, originalPrice: 0,
  stock: 0, coverImage: '', description: '', statusBool: true, isAiGenerated: true });
const form = ref(emptyForm());

async function load(page = query.value.page) {
  loading.value = true;
  query.value.page = page;
  try {
    const data = await api.products(query.value);
    list.value = data.list; total.value = data.total;
  } finally { loading.value = false; }
}
function openCreate() { form.value = emptyForm(); dialog.value = true; }
function openEdit(row) {
  form.value = { ...row, categoryId: row.category_id, coverImage: row.cover_image,
    statusBool: !!row.status, isAiGenerated: !!row.is_ai_generated };
  dialog.value = true;
}
async function save() {
  const payload = { ...form.value, status: form.value.statusBool ? 1 : 0 };
  delete payload.statusBool;
  delete payload.id;
  if (form.value.id) await api.updateProduct(form.value.id, payload);
  else await api.createProduct(payload);
  ElMessage.success('保存成功'); dialog.value = false; load(1);
}
async function remove(row) {
  await ElMessageBox.confirm(`确定删除「${row.name}」？`, '提示', { type: 'warning' });
  await api.deleteProduct(row.id);
  ElMessage.success('已删除'); load();
}
onMounted(async () => { categories.value = (await api.categories()).list; load(1); });
</script>
