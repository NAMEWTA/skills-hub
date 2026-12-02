import { projects, timeline } from './fixture.mjs';
import { crumbs } from './layout.mjs';

export function demo(root) {
  return `${crumbs(root,[['原型演示']])}<header class="page-head"><h1>Home 更新演示</h1><p>用独立的本地样例体验登记、保存日志和刷新后的公开结果。</p></header>
  <div class="demo-layout" id="demo-lab"><section class="demo-panel"><h2>Home 资料</h2><p id="demo-source">已有 ${projects.length} 个项目，${timeline().length} 个区间。</p>
  <fieldset class="demo-actions enhanced-only"><legend>模拟一次变更</legend><label><input type="radio" name="change" value="add" checked> 登记 Harbor，并保存首段日志</label><label><input type="radio" name="change" value="remove"> 解除 Relay 的登记，保留日志原文</label><label><input type="radio" name="change" value="empty"> 清空此次演示的登记清单</label></fieldset>
  <button class="secondary-button enhanced-only" id="demo-save" type="button">保存样例变更</button>
  <div class="demo-build enhanced-only"><label><input id="demo-fail" type="checkbox"> 模拟下一次构建失败</label><button class="primary-button" id="demo-refresh" type="button">刷新公开结果 →</button></div></section>
  <section class="demo-panel"><h2>公开结果预览</h2><p id="demo-count">${projects.length} 个项目 · ${timeline().length} 个区间</p>
  <ul class="demo-output" id="demo-public">${projects.map(p=>`<li data-id="${p.id}" data-name="${p.name}" data-ranges="${p.periods.length}"><span>${p.name} <small>${p.id}</small></span><span>${p.periods.length} 个区间</span></li>`).join('')}</ul>
  <p id="demo-status" role="status">已载入初始样例。</p><button class="text-link enhanced-only" id="demo-reset" type="button">重置演示</button></section></div>
  <p class="demo-footnote">所有操作仅作用于本页。返回主导航即可继续浏览固定版本的项目与日志。</p>`;
}
