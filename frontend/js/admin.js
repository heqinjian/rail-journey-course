/* 何秦剑 | 24001010418 | 2026-12-03 | Codex GPT-6 */
'use strict';
const he_adminMeta = {
  trains: ['车次', {he_number:'车次号',he_from:'出发车站',he_to:'到达车站',he_departure:'发车时间',he_arrival:'到达时间',he_price:'二等座票价',he_capacity:'每日席位',he_stops:'经停站'}],
  stations: ['车站', {he_name:'站名',he_city:'城市',he_pinyin:'拼音'}],
  notices: ['公告', {he_title:'标题',he_body:'正文',he_category:'分类'}]
};
let he_entityName = 'trains';
let he_adminPage = 1;
let he_adminSearch = '';
let he_requestNumber = 0;
let he_editorId = null;

async function he_chart() {
  const he_values = await he_api('/admin/overview');
  const he_canvas = he_el('.he_chart');
  he_canvas.setAttribute('aria-label',he_values.map(he_item => he_item.he_label + ' ' + he_item.he_total).join('，'));
  const he_ctx = he_canvas.getContext('2d');
  const he_max = Math.max(1,...he_values.map(he_item => he_item.he_total));
  const he_animate = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const he_start = performance.now();
  function he_draw(he_now) {
    const he_progress = he_animate ? Math.min(1,(he_now-he_start)/350) : 1;
    he_ctx.clearRect(0,0,660,176);
    he_ctx.font = '16px Microsoft YaHei, sans-serif';
    he_values.forEach(({he_label,he_total},he_i) => {
      const he_y = 9 + he_i*42;
      he_ctx.fillStyle='#385d50';
      he_ctx.fillText(he_label,0,he_y+19);
      he_ctx.fillStyle='#e5eee6';
      he_ctx.fillRect(92,he_y,502,24);
      const he_width = 502*he_total/he_max*(1-(1-he_progress)**2);
      he_ctx.fillStyle='#27725a';
      he_ctx.fillRect(92,he_y,he_width,24);
      he_ctx.fillStyle='#17342d';
      he_ctx.fillText(String(he_total),607,he_y+19);
    });
    if (he_progress < 1 && he_canvas.isConnected) requestAnimationFrame(he_draw);
  }
  requestAnimationFrame(he_draw);
}
async function he_adminList() {
  const he_call = ++he_requestNumber;
  const he_entity = he_entityName;
  const he_params = new URLSearchParams({page:he_adminPage,q:he_adminSearch});
  const [he_response,he_stations] = await Promise.all([
    he_api('/admin/' + he_entity + '?' + he_params), he_entity === 'trains' ? he_api('/stations') : []
  ]);
  if (he_call !== he_requestNumber) return;
  const he_totalPages = Math.max(1, Math.ceil(he_response.total / 5));
  if (he_adminPage > he_totalPages) { he_adminPage = he_totalPages; return he_adminList(); }
  const [he_label,he_fields] = he_adminMeta[he_entity];
  const he_names = new Map(he_stations.map(he_station => [he_station.he_id,he_station.he_name]));
  const he_keys = Object.keys(he_fields);
  const he_box = he_el('#he_adminRows');
  he_box.innerHTML = `<div class="he_data"><table><thead><tr><th>ID</th>${Object.values(he_fields).map(he_name => `<th>${he_name}</th>`).join('')}<th>操作</th></tr></thead><tbody>
    ${he_response.list.map(he_record => `<tr><td>${he_record.he_id}</td>${he_keys.map(he_key => `<td>${he_esc(['he_from','he_to'].includes(he_key) ? he_names.get(he_record[he_key]) || he_record[he_key] : he_record[he_key])}</td>`).join('')}<td><div class="he_adminButtons"><button class="he_soft" data-edit="${he_record.he_id}">编辑</button><button class="he_soft" data-delete="${he_record.he_id}">删除</button></div></td></tr>`).join('') || `<tr><td colspan="${he_keys.length+2}">没有匹配的记录</td></tr>`}</tbody></table></div>
    <div class="he_row he_controls"><button class="he_soft" id="he_prev" ${he_adminPage === 1 ? 'disabled' : ''}>上一页</button>
    <span>第 ${he_adminPage} / ${he_totalPages} 页，共 ${he_response.total} 条</span>
    <button class="he_soft" id="he_next" ${he_adminPage >= he_totalPages ? 'disabled' : ''}>下一页</button></div>`;
  function he_open(he_record = {}) {
    he_editorId = he_record.he_id ?? null;
    he_el('#he_editTitle').textContent = (he_editorId ? '编辑' : '新增') + he_label;
    he_el('#he_editStatus').textContent = '';
    he_el('#he_editFields').innerHTML = he_keys.map(he_key => {
      const he_value = he_esc(he_record[he_key]);
      let he_control;
      if (['he_from','he_to'].includes(he_key)) he_control = `<select name="${he_key}" required><option value="">选择车站</option>${he_stations.map(he_station => `<option value="${he_station.he_id}" ${he_station.he_id === he_record[he_key] ? 'selected' : ''}>${he_esc(he_station.he_name)}</option>`).join('')}</select>`;
      else if (['he_departure','he_arrival'].includes(he_key)) he_control = `<input name="${he_key}" type="time" required value="${he_value}">`;
      else if (['he_price','he_capacity'].includes(he_key)) he_control = `<input name="${he_key}" type="number" min="0" step="${he_key === 'he_price' ? '0.01' : '1'}" required value="${he_value}">`;
      else if (he_key === 'he_body') he_control = `<textarea name="${he_key}" required maxlength="2000">${he_value}</textarea>`;
      else he_control = `<input name="${he_key}" required value="${he_value}">`;
      return `<label>${he_fields[he_key]}${he_control}</label>`;
    }).join('');
    he_el('#he_editor').showModal();
  }
  he_el('#he_add').onclick = () => he_open();
  he_all('[data-edit]',he_box).forEach(he_item => {
    he_item.onclick = () => he_open(he_response.list.find(he_row => String(he_row.he_id) === he_item.dataset.edit));
  });
  he_all('[data-delete]',he_box).forEach(he_item => {
    he_item.onclick = async () => {
      if (!confirm('确定删除该记录？')) return;
      he_item.disabled = true;
      try { await he_api('/admin/' + he_entity + '/' + he_item.dataset.delete,'DELETE'); await Promise.all([he_adminList(),he_chart()]); }
      catch (he_error) { he_item.disabled = false; if (!he_loginRequired(he_error)) he_status(he_error.message); }
    };
  });
  he_el('#he_prev').onclick = () => { he_adminPage--; he_refresh(); };
  he_el('#he_next').onclick = () => { he_adminPage++; he_refresh(); };
}
function he_refresh() {
  he_status();
  he_adminList().catch(he_error => { if (!he_loginRequired(he_error)) he_status(he_error.message); });
}
async function he_dashboard() {
  await he_api('/me');
  he_pageFrame('后台管理','维护车次、站点和公告。',`<section class="he_panel he_stack">
    <div class="he_heading"><h2>数据概览</h2><button class="he_soft" id="he_adminLogout">退出后台</button></div>
    <canvas class="he_chart" width="660" height="176" role="img"></canvas></section>
    <section class="he_panel he_stack"><div class="he_tabs">${Object.entries(he_adminMeta).map(([he_key,[he_label]],he_i) => `<button data-entity="${he_key}" type="button" aria-pressed="${he_i===0}">${he_label}</button>`).join('')}</div>
    <form id="he_filter" class="he_row"><input type="search" name="q" aria-label="搜索记录" placeholder="搜索当前表"><button type="submit" class="he_soft">搜索</button><button type="button" id="he_add" class="he_button">新增记录</button></form>
    ${he_feedback}<div id="he_adminRows" aria-live="polite">正在加载…</div></section>
    <dialog id="he_editor" class="he_dialog"><form id="he_edit" class="he_form"><h2 id="he_editTitle"></h2><div id="he_editFields" class="he_form"></div><p id="he_editStatus" class="he_status" role="status"></p><div class="he_row"><button class="he_button" type="submit">保存</button><button class="he_soft" id="he_close" type="button">取消</button></div></form></dialog>`);
  he_all('[data-entity]').forEach(he_tab => {
    he_tab.onclick = () => {
      he_all('[data-entity]').forEach(he_other => he_other.setAttribute('aria-pressed',String(he_other === he_tab)));
      he_entityName = he_tab.dataset.entity;
      he_adminPage = 1;
      he_adminSearch = '';
      he_el('#he_filter').reset();
      he_el('#he_adminRows').textContent = '正在加载…';
      he_el('#he_add').onclick = null;
      he_refresh();
    };
  });
  he_form('#he_filter', async (he_data) => {
    he_adminSearch = he_data.q;
    he_adminPage = 1;
    await he_adminList();
  });
  he_el('#he_close').onclick = () => he_el('#he_editor').close();
  he_form('#he_edit', async (he_data) => {
    he_el('#he_editStatus').textContent = '';
    try {
      await he_api('/admin/' + he_entityName + (he_editorId ? '/' + he_editorId : ''), he_editorId ? 'PUT' : 'POST', he_data);
      he_el('#he_editor').close();
      await Promise.all([he_adminList(),he_chart()]);
    } catch (he_error) {
      if (!he_loginRequired(he_error)) he_el('#he_editStatus').textContent = he_error.message;
    }
  });
  he_el('#he_adminLogout').onclick = async () => {
    try { await he_api('/auth/logout','POST'); }
    catch (he_error) { if (he_error.status !== 401) return he_status(he_error.message); }
    he_save('admin',''); location.href = '/admin-login.html';
  };
  await Promise.all([he_adminList(),he_chart()]);
}
he_dashboard().catch(he_error => {
  if (!he_loginRequired(he_error)) he_pageFrame('后台暂不可用',he_esc(he_error.message),`<div class="he_panel">${he_button('返回首页','/index.html')}</div>`);
});
