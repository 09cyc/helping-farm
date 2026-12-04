<!--
 @FILE-DOC 用户管理页
职责：调用 api.users() 展示注册用户列表（最多 50 条），字段含用户名/昵称/手机号（脱敏）/角色。
不支持修改密码或删除用户，保持最小化权限。
-->
<template>
  <div class="page">
    <div class="card">
      <el-alert type="info" :closable="false" title="手机号已脱敏显示；系统不存储密码明文，仅存储 bcrypt 哈希。" style="margin-bottom:16px" />
      <el-table :data="list" stripe>
        <el-table-column prop="id" label="ID" width="70" />
        <el-table-column prop="username" label="用户名" />
        <el-table-column prop="nickname" label="昵称" />
        <el-table-column prop="phone" label="手机号" />
        <el-table-column label="角色" width="100">
          <template #default="{ row }"><el-tag :type="row.role === 'admin' ? 'warning' : 'success'">{{ row.role === 'admin' ? '管理员' : '用户' }}</el-tag></template>
        </el-table-column>
        <el-table-column prop="createdAt" label="注册时间" min-width="180" />
      </el-table>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { api } from '../api';
const list = ref([]);
onMounted(async () => { list.value = (await api.users()).list; });
</script>
