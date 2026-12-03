<!--
 @FILE-DOC 登录页
职责：管理员账号密码表单，提交调用 api.login，成功后把 token 与用户信息写入 localStorage 并跳转 /dashboard。
初始账号：admin / admin123。
-->
<template>
  <div class="login-page">
    <div class="login-card">
      <h1>助农优选 · 管理后台</h1>
      <p>乡村振兴助农商城 · 综合大作业演示</p>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="0" @keyup.enter="submit">
        <el-form-item prop="username">
          <el-input v-model="form.username" placeholder="用户名" size="large" prefix-icon="User" />
        </el-form-item>
        <el-form-item prop="password">
          <el-input v-model="form.password" type="password" placeholder="密码" size="large" prefix-icon="Lock" show-password />
        </el-form-item>
        <el-button type="success" size="large" style="width:100%" :loading="loading" @click="submit">登录</el-button>
      </el-form>
      <div class="tip">演示管理员：admin / admin123</div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { api } from '../api';

const router = useRouter();
const formRef = ref();
const loading = ref(false);
const form = ref({ username: 'admin', password: 'admin123' });
const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
};

async function submit() {
  await formRef.value.validate();
  loading.value = true;
  try {
    const data = await api.login(form.value);
    if (data.user.role !== 'admin') throw new Error('该账号不是管理员');
    localStorage.setItem('hf_token', data.token);
    localStorage.setItem('hf_user', JSON.stringify(data.user));
    ElMessage.success('登录成功');
    router.push('/dashboard');
  } catch (e) {
    ElMessage.error(e.message || '登录失败');
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.tip { text-align:center; margin-top:18px; font-size:12px; color:#9ca3af; }
</style>
