<!--
 @FILE-DOC 订单管理页
关键方法：
  - load()：按状态筛选订单列表（支持 all=1 查看全部）。
  - detail()：查看订单详情与明细快照（商品名、价格、数量均为下单时快照）。
  - advance()：流转订单状态（发货/完成），调 api.updateOrderStatus。
手机号在后接口已脱敏，页面直接展示即可。
-->
<template>
  <div class="page">
    <div class="card">
      <div class="toolbar">
        <el-select v-model="query.status" placeholder="全部状态" clearable style="width:160px">
          <el-option v-for="s in statuses" :key="s.value" :label="s.label" :value="s.value" />
        </el-select>
        <el-button type="primary" @click="load(1)">筛选</el-button>
      </div>
      <el-table :data="list" stripe v-loading="loading">
        <el-table-column prop="id" label="ID" width="70" />
        <el-table-column prop="order_no" label="订单号" min-width="180" />
        <el-table-column prop="username" label="下单用户" width="120" />
        <el-table-column label="金额" width="100"><template #default="{ row }">¥{{ row.total_amount }}</template></el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }"><el-tag :type="tagType(row.status)">{{ statusLabel(row.status) }}</el-tag></template>
        </el-table-column>
        <el-table-column prop="receiver_name" label="收货人" width="100" />
        <el-table-column prop="receiver_phone" label="手机号" width="130" />
        <el-table-column prop="created_at" label="下单时间" min-width="170" />
        <el-table-column label="操作" width="170">
          <template #default="{ row }">
            <el-button link type="primary" @click="detail(row)">详情</el-button>
            <el-button v-if="row.status !== 'completed' && row.status !== 'cancelled'" link type="success"
              @click="advance(row)">{{ row.status === 'paid' ? '发货' : '完成' }}</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="pagination">
        <el-pagination background layout="prev, pager, next" :total="total" :page-size="query.pageSize"
          :current-page="query.page" @current-change="load" />
      </div>
    </div>

    <el-dialog v-model="dialog" title="订单详情" width="600px">
      <template v-if="current.order">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="订单号">{{ current.order.order_no }}</el-descriptions-item>
          <el-descriptions-item label="状态">{{ statusLabel(current.order.status) }}</el-descriptions-item>
          <el-descriptions-item label="收货人">{{ current.order.receiver_name }}</el-descriptions-item>
          <el-descriptions-item label="手机号">{{ current.order.receiver_phone }}</el-descriptions-item>
          <el-descriptions-item label="地址" :span="2">{{ current.order.receiver_address }}</el-descriptions-item>
          <el-descriptions-item label="金额">¥{{ current.order.total_amount }}</el-descriptions-item>
          <el-descriptions-item label="备注">{{ current.order.remark || '无' }}</el-descriptions-item>
        </el-descriptions>
        <el-table :data="current.items" style="margin-top:16px" size="small">
          <el-table-column prop="product_name" label="商品" />
          <el-table-column prop="price" label="单价" width="90" />
          <el-table-column prop="quantity" label="数量" width="70" />
          <el-table-column prop="subtotal" label="小计" width="90" />
        </el-table>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import { api } from '../api';
const statuses = [
  { value: 'paid', label: '待发货' }, { value: 'shipped', label: '已发货' },
  { value: 'completed', label: '已完成' }, { value: 'cancelled', label: '已取消' }
];
const labelMap = { pending: '待支付', paid: '待发货', shipped: '已发货', completed: '已完成', cancelled: '已取消' };
const statusLabel = (s) => labelMap[s] || s;
const tagType = (s) => ({ paid: 'warning', shipped: 'primary', completed: 'success', cancelled: 'info' }[s] || 'info');
const list = ref([]), total = ref(0), loading = ref(false), dialog = ref(false), current = ref({});
const query = ref({ page: 1, pageSize: 10, status: '', all: 1 });
async function load(page = query.value.page) {
  loading.value = true; query.value.page = page;
  try { const data = await api.orders(query.value); list.value = data.list; total.value = data.total; }
  finally { loading.value = false; }
}
async function detail(row) {
  current.value = await api.order(row.id); dialog.value = true;
}
async function advance(row) {
  const next = row.status === 'paid' ? 'shipped' : 'completed';
  await api.updateOrderStatus(row.id, next);
  ElMessage.success('状态已更新'); load();
}
onMounted(() => load(1));
</script>
