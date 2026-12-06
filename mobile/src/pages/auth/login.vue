<!--
 @FILE-DOC 移动端登录/注册页
职责：同一页面切换登录与注册模式。
关键方法：submit 调 api.login 或 api.register，成功后把 token/user 写入 uni Storage 并返回上一页。
注意：注册接口成功后直接返回 token（后端自动登录），无需再调登录。
-->
<template>
  <view class="page">
    <view class="card">
      <view class="tabs">
        <text :class="['tab', mode === 'login' ? 'active' : '']" @click="mode = 'login'">登录</text>
        <text :class="['tab', mode === 'register' ? 'active' : '']" @click="mode = 'register'">注册</text>
      </view>
      <input class="field" v-model="form.username" placeholder="用户名" />
      <input v-if="mode === 'register'" class="field" v-model="form.nickname" placeholder="昵称（选填）" />
      <input v-if="mode === 'register'" class="field" v-model="form.phone" placeholder="手机号（选填）" type="number" maxlength="11" />
      <input class="field" v-model="form.password" placeholder="密码（至少 6 位）" password />
      <view class="btn-primary submit" @click="submit">{{ mode === 'login' ? '登录' : '注册并登录' }}</view>
      <view class="muted tip">演示账号：demo / demo123（普通用户）　admin / admin123（管理员）</view>
    </view>
  </view>
</template>

<script>
import { api } from '../../common/api';
export default {
  data() { return { mode: 'login', form: { username: '', password: '', nickname: '', phone: '' } }; },
  methods: {
    async submit() {
      if (!this.form.username || this.form.password.length < 6) {
        uni.showToast({ title: '请填写用户名和密码', icon: 'none' }); return;
      }
      try {
        const data = this.mode === 'login'
          ? await api.login({ username: this.form.username, password: this.form.password })
          : await api.register(this.form);
        if (!data.token) {
          const login = await api.login({ username: this.form.username, password: this.form.password });
          this.save(login);
        } else this.save(data);
      } catch (e) { console.warn(e); }
    },
    save(data) {
      uni.setStorageSync('hf_token', data.token);
      uni.setStorageSync('hf_user', data.user);
      uni.showToast({ title: '登录成功', icon: 'success' });
      setTimeout(() => uni.navigateBack(), 600);
    }
  }
};
</script>

<style scoped>
.tabs { display:flex; gap:20px; margin-bottom:20px; }
.tab { font-size:17px; color:#9ca3af; padding-bottom:6px; }
.tab.active { color:#16a34a; font-weight:700; border-bottom:2px solid #16a34a; }
.field { height:44px; border-bottom:1px solid #e5e7eb; margin-bottom:10px; font-size:14px; }
.submit { margin-top:22px; }
.tip { margin-top:16px; line-height:1.7; }
</style>
