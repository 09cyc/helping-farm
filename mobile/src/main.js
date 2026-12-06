/*
 @FILE-DOC uni-app 移动端入口文件
职责：创建 Vue 应用实例并挂载 App.vue。
注意：uni-app 的页面路由由 src/pages.json 统一配置，不在这里注册。
*/
import { createApp } from 'vue';
import App from './App.vue';

const app = createApp(App);
app.mount('#app');
