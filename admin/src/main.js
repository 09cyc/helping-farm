/*
 @FILE-DOC PC 管理端入口文件
职责：创建 Vue 应用实例，依次注册 Pinia 状态管理、Vue Router 路由、Element Plus 组件库（中文语言包）与全部图标组件，最后挂载到 #app。
注意：styles.css 在这里全局引入，Element Plus 的中文语言包保证组件内置文案为中文。
*/
import { createApp } from 'vue';
import { createPinia } from 'pinia';
import ElementPlus from 'element-plus';
import zhCn from 'element-plus/es/locale/lang/zh-cn';
import * as ElementPlusIconsVue from '@element-plus/icons-vue';
import 'element-plus/dist/index.css';
import './styles.css';
import App from './App.vue';
import router from './router';

const app = createApp(App);
for (const [key, component] of Object.entries(ElementPlusIconsVue)) app.component(key, component);
app.use(createPinia());
app.use(router);
app.use(ElementPlus, { locale: zhCn });
app.mount('#app');
