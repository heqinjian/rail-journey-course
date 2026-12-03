/* 何秦剑 | 24001010418 | 2026-12-03 | Codex GPT-6 */
'use strict';
const yuan_adminMeta = {
  trains: ['车次', {yuan_number:'车次号',yuan_from:'出发车站',yuan_to:'到达车站',yuan_departure:'发车时间',yuan_arrival:'到达时间',yuan_price:'二等座票价',yuan_capacity:'每日席位',yuan_stops:'经停站'}],
  stations: ['车站', {yuan_name:'站名',yuan_city:'城市',yuan_pinyin:'拼音'}],
  notices: ['公告', {yuan_title:'标题',yuan_body:'正文',yuan_category:'分类'}]
};
let yuan_entityName = 'trains';
let yuan_adminPage = 1;
let yuan_adminSearch = '';
let yuan_requestNumber = 0;
let yuan_editorId = null;

async function yuan_chart() {
  const yuan_values = await yuan_api('/admin/overview');
  const yuan_canvas = yuan_el('.yuan_chart');
  yuan_canvas.setAttribute('aria-label',yuan_values.map(yuan_item => yuan_item.yuan_label + ' ' + yuan_item.yuan_total).join('，'));
  const yuan_ctx = yuan_canvas.getContext('2d');
  const yuan_max = Math.max(1,...yuan_values.map(yuan_item => yuan_item.yuan_total));
  const yuan_animate = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const yuan_start = performance.now();
  function yuan_draw(yuan_now) {
    const yuan_progress = yuan_animate ? Math.min(1,(yuan_now-yuan_start)/350) : 1;
    yuan_ctx.clearRect(0,0,660,176);
    yuan_ctx.font = '16px Microsoft YaHei, sans-serif';
    yuan_values.forEach(({yuan_label,yuan_total},yuan_i) => {
      const yuan_y = 9 + yuan_i*42;
      yuan_ctx.fillStyle='#385d50';
      yuan_ctx.fillText(yuan_label,0,yuan_y+19);
      yuan_ctx.fillStyle='#e5eee6';
      yuan_ctx.fillRect(92,yuan_y,502,24);
      const yuan_width = 502*yuan_total/yuan_max*(1-(1-yuan_progress)**2);
      yuan_ctx.fillStyle='#27725a';
      yuan_ctx.fillRect(92,yuan_y,yuan_width,24);
      yuan_ctx.fillStyle='#17342d';
      yuan_ctx.fillText(String(yuan_total),607,yuan_y+19);
    });
    if (yuan_progress < 1 && yuan_canvas.isConnected) requestAnimationFrame(yuan_draw);
  }
  requestAnimationFrame(yuan_draw);
}
async function yuan_adminList() {
  const yuan_call = ++yuan_requestNumber;
  const yuan_entity = yuan_entityName;
  const yuan_params = new URLSearchParams({page:yuan_adminPage,q:yuan_adminSearch});
  const [yuan_response,yuan_stations] = await Promise.all([
    yuan_api('/admin/' + yuan_entity + '?' + yuan_params), yuan_entity === 'trains' ? yuan_api('/stations') : []
  ]);
  if (yuan_call !== yuan_requestNumber) return;
  const yuan_totalPages = Math.max(1, Math.ceil(yuan_response.total / 5));
  if (yuan_adminPage > yuan_totalPages) { yuan_adminPage = yuan_totalPages; return yuan_adminList(); }
  const [yuan_label,yuan_fields] = yuan_adminMeta[yuan_entity];
  const yuan_names = new Map(yuan_stations.map(yuan_station => [yuan_station.yuan_id,yuan_station.yuan_name]));
  const yuan_keys = Object.keys(yuan_fields);
  const yuan_box = yuan_el('#yuan_adminRows');
  yuan_box.innerHTML = `<div class="yuan_data"><table><thead><tr><th>ID</th>${Object.values(yuan_fields).map(yuan_name => `<th>${yuan_name}</th>`).join('')}<th>操作</th></tr></thead><tbody>
    ${yuan_response.list.map(yuan_record => `<tr><td>${yuan_record.yuan_id}</td>${yuan_keys.map(yuan_key => `<td>${yuan_esc(['yuan_from','yuan_to'].includes(yuan_key) ? yuan_names.get(yuan_record[yuan_key]) || yuan_record[yuan_key] : yuan_record[yuan_key])}</td>`).join('')}<td><div class="yuan_adminButtons"><button class="yuan_soft" data-edit="${yuan_record.yuan_id}">编辑</button><button class="yuan_soft" data-delete="${yuan_record.yuan_id}">删除</button></div></td></tr>`).join('') || `<tr><td colspan="${yuan_keys.length+2}">没有匹配的记录</td></tr>`}</tbody></table></div>
    <div class="yuan_row yuan_controls"><button class="yuan_soft" id="yuan_prev" ${yuan_adminPage === 1 ? 'disabled' : ''}>上一页</button>
    <span>第 ${yuan_adminPage} / ${yuan_totalPages} 页，共 ${yuan_response.total} 条</span>
    <button class="yuan_soft" id="yuan_next" ${yuan_adminPage >= yuan_totalPages ? 'disabled' : ''}>下一页</button></div>`;
  function yuan_open(yuan_record = {}) {
    yuan_editorId = yuan_record.yuan_id ?? null;
    yuan_el('#yuan_editTitle').textContent = (yuan_editorId ? '编辑' : '新增') + yuan_label;
    yuan_el('#yuan_editStatus').textContent = '';
    yuan_el('#yuan_editFields').innerHTML = yuan_keys.map(yuan_key => {
      const yuan_value = yuan_esc(yuan_record[yuan_key]);
      let yuan_control;
      if (['yuan_from','yuan_to'].includes(yuan_key)) yuan_control = `<select name="${yuan_key}" required><option value="">选择车站</option>${yuan_stations.map(yuan_station => `<option value="${yuan_station.yuan_id}" ${yuan_station.yuan_id === yuan_record[yuan_key] ? 'selected' : ''}>${yuan_esc(yuan_station.yuan_name)}</option>`).join('')}</select>`;
      else if (['yuan_departure','yuan_arrival'].includes(yuan_key)) yuan_control = `<input name="${yuan_key}" type="time" required value="${yuan_value}">`;
      else if (['yuan_price','yuan_capacity'].includes(yuan_key)) yuan_control = `<input name="${yuan_key}" type="number" min="0" step="${yuan_key === 'yuan_price' ? '0.01' : '1'}" required value="${yuan_value}">`;
      else if (yuan_key === 'yuan_body') yuan_control = `<textarea name="${yuan_key}" required maxlength="2000">${yuan_value}</textarea>`;
      else yuan_control = `<input name="${yuan_key}" required value="${yuan_value}">`;
      return `<label>${yuan_fields[yuan_key]}${yuan_control}</label>`;
    }).join('');
    yuan_el('#yuan_editor').showModal();
  }
  yuan_el('#yuan_add').onclick = () => yuan_open();
  yuan_all('[data-edit]',yuan_box).forEach(yuan_item => {
    yuan_item.onclick = () => yuan_open(yuan_response.list.find(yuan_row => String(yuan_row.yuan_id) === yuan_item.dataset.edit));
  });
  yuan_all('[data-delete]',yuan_box).forEach(yuan_item => {
    yuan_item.onclick = async () => {
      if (!confirm('确定删除该记录？')) return;
      yuan_item.disabled = true;
      try { await yuan_api('/admin/' + yuan_entity + '/' + yuan_item.dataset.delete,'DELETE'); await Promise.all([yuan_adminList(),yuan_chart()]); }
      catch (yuan_error) { yuan_item.disabled = false; if (!yuan_loginRequired(yuan_error)) yuan_status(yuan_error.message); }
    };
  });
  yuan_el('#yuan_prev').onclick = () => { yuan_adminPage--; yuan_refresh(); };
  yuan_el('#yuan_next').onclick = () => { yuan_adminPage++; yuan_refresh(); };
}
function yuan_refresh() {
  yuan_status();
  yuan_adminList().catch(yuan_error => { if (!yuan_loginRequired(yuan_error)) yuan_status(yuan_error.message); });
}
async function yuan_dashboard() {
  await yuan_api('/me');
  yuan_pageFrame('后台管理','维护车次、站点和公告。',`<section class="yuan_panel yuan_stack">
    <div class="yuan_heading"><h2>数据概览</h2><button class="yuan_soft" id="yuan_adminLogout">退出后台</button></div>
    <canvas class="yuan_chart" width="660" height="176" role="img"></canvas></section>
    <section class="yuan_panel yuan_stack"><div class="yuan_tabs">${Object.entries(yuan_adminMeta).map(([yuan_key,[yuan_label]],yuan_i) => `<button data-entity="${yuan_key}" type="button" aria-pressed="${yuan_i===0}">${yuan_label}</button>`).join('')}</div>
    <form id="yuan_filter" class="yuan_row"><input type="search" name="q" aria-label="搜索记录" placeholder="搜索当前表"><button type="submit" class="yuan_soft">搜索</button><button type="button" id="yuan_add" class="yuan_button">新增记录</button></form>
    ${yuan_feedback}<div id="yuan_adminRows" aria-live="polite">正在加载…</div></section>
    <dialog id="yuan_editor" class="yuan_dialog"><form id="yuan_edit" class="yuan_form"><h2 id="yuan_editTitle"></h2><div id="yuan_editFields" class="yuan_form"></div><p id="yuan_editStatus" class="yuan_status" role="status"></p><div class="yuan_row"><button class="yuan_button" type="submit">保存</button><button class="yuan_soft" id="yuan_close" type="button">取消</button></div></form></dialog>`);
  yuan_all('[data-entity]').forEach(yuan_tab => {
    yuan_tab.onclick = () => {
      yuan_all('[data-entity]').forEach(yuan_other => yuan_other.setAttribute('aria-pressed',String(yuan_other === yuan_tab)));
      yuan_entityName = yuan_tab.dataset.entity;
      yuan_adminPage = 1;
      yuan_adminSearch = '';
      yuan_el('#yuan_filter').reset();
      yuan_el('#yuan_adminRows').textContent = '正在加载…';
      yuan_el('#yuan_add').onclick = null;
      yuan_refresh();
    };
  });
  yuan_form('#yuan_filter', async (yuan_data) => {
    yuan_adminSearch = yuan_data.q;
    yuan_adminPage = 1;
    await yuan_adminList();
  });
  yuan_el('#yuan_close').onclick = () => yuan_el('#yuan_editor').close();
  yuan_form('#yuan_edit', async (yuan_data) => {
    yuan_el('#yuan_editStatus').textContent = '';
    try {
      await yuan_api('/admin/' + yuan_entityName + (yuan_editorId ? '/' + yuan_editorId : ''), yuan_editorId ? 'PUT' : 'POST', yuan_data);
      yuan_el('#yuan_editor').close();
      await Promise.all([yuan_adminList(),yuan_chart()]);
    } catch (yuan_error) {
      if (!yuan_loginRequired(yuan_error)) yuan_el('#yuan_editStatus').textContent = yuan_error.message;
    }
  });
  yuan_el('#yuan_adminLogout').onclick = async () => {
    try { await yuan_api('/auth/logout','POST'); }
    catch (yuan_error) { if (yuan_error.status !== 401) return yuan_status(yuan_error.message); }
    yuan_save('admin',''); location.href = '/admin-login.html';
  };
  await Promise.all([yuan_adminList(),yuan_chart()]);
}
yuan_dashboard().catch(yuan_error => {
  if (!yuan_loginRequired(yuan_error)) yuan_pageFrame('后台暂不可用',yuan_esc(yuan_error.message),`<div class="yuan_panel">${yuan_button('返回首页','/index.html')}</div>`);
});
