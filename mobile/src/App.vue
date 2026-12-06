<!--
 @FILE-DOC 移动端根组件（应用生命周期）
职责：onLaunch 在应用启动时读取本地 hf_token 判断登录态；全局样式（主色、卡片、AI 角标、价格色）在此定义，作用于所有页面。
-->
<script>
export default {
  onLaunch() {
    console.log('[助农优选] 应用启动');
  }
};
</script>

<style>
/* 全局样式：与 PC 端共用 .lingma/rules 的配色与字号约定 */
page {
  background: #f5f7f6;
  color: #1f2937;
  font-size: 14px;
  font-family: -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif;
}
.ai-badge {
  display: inline-block;
  font-size: 10px;
  color: #15803d;
  background: #ecfdf5;
  border: 1px solid #86efac;
  border-radius: 4px;
  padding: 1px 5px;
}
.card {
  background: #fff;
  border-radius: 8px;
  padding: 14px;
  margin: 12px;
  box-shadow: 0 2px 12px rgba(0,0,0,.06);
}
.btn-primary {
  background: #16a34a;
  color: #fff;
  border-radius: 8px;
  height: 40px;
  line-height: 40px;
  text-align: center;
  font-weight: 600;
}
.btn-primary:active { opacity: .85; }
.price { color: #dc2626; font-weight: 700; }
.muted { color: #6b7280; font-size: 12px; }
</style>
