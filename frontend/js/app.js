/* 何秦剑 | 24001010418 | 2026-12-03 | Codex GPT-6 */
'use strict';
const yuan_page = document.body.dataset.page;
const yuan_main = document.querySelector('#yuan_main');
const yuan_params = new URLSearchParams(location.search);
const yuan_today = () => new Intl.DateTimeFormat('sv-SE', { timeZone:'Asia/Shanghai' }).format(new Date());
const yuan_el = (yuan_selector, yuan_root = document) => yuan_root.querySelector(yuan_selector);
const yuan_all = (yuan_selector, yuan_root = document) => [...yuan_root.querySelectorAll(yuan_selector)];
const yuan_esc = (yuan_value) => String(yuan_value ?? '').replace(/[&<>"']/g, yuan_char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[yuan_char]);
const yuan_saved = (yuan_key, yuan_default) => {
  try { return JSON.parse(localStorage.getItem('yuan_' + yuan_key)) ?? yuan_default; }
  catch { return yuan_default; }
};
const yuan_save = (yuan_key, yuan_value) => localStorage.setItem('yuan_' + yuan_key, JSON.stringify(yuan_value));
const yuan_scope = yuan_page.startsWith('admin') ? 'admin' : 'user';

async function yuan_api(yuan_path, yuan_method = 'GET', yuan_body) {
  try {
    const yuan_token = yuan_saved(yuan_scope, '') || '';
    const yuan_response = await fetch('/api' + yuan_path, {
      method: yuan_method,
      headers: { ...(yuan_token ? {Authorization:'Bearer ' + yuan_token} : {}), ...(yuan_body ? {'Content-Type':'application/json'} : {}) },
      ...(yuan_body ? {body:JSON.stringify(yuan_body)} : {})
    });
    const yuan_result = await yuan_response.json();
    if (yuan_result.code !== 0) throw Object.assign(Error(yuan_result.msg), { status:yuan_response.status });
    console.log(yuan_method, yuan_path, /\/(login|register)$/.test(yuan_path) ? yuan_result.data.user : yuan_result.data);
    return yuan_result.data;
  } catch (yuan_error) {
    console.error(yuan_method, yuan_path, yuan_error.message);
    throw yuan_error;
  }
}
function yuan_loginRequired(yuan_error) {
  if (yuan_error.status !== 401 && yuan_error.status !== 403) return false;
  yuan_save(yuan_scope, '');
  location.href = (yuan_scope === 'admin' ? '/admin-login.html' : '/login.html') + '?' +
    new URLSearchParams({next: location.pathname + location.search});
  return true;
}
function yuan_status(yuan_message = '') { yuan_el('#yuan_status').textContent = yuan_message; }
function yuan_pageFrame(yuan_title, yuan_subtitle, yuan_content, yuan_narrow = false) {
  yuan_main.innerHTML = `<section class="yuan_shell yuan_page ${yuan_narrow ? 'yuan_narrow' : ''}"><h1>${yuan_title}</h1><p>${yuan_subtitle}</p>${yuan_content}</section>`;
}
function yuan_button(yuan_text, yuan_href, yuan_soft = false) {
  return `<a class="${yuan_soft ? 'yuan_soft' : 'yuan_button'}" href="${yuan_esc(yuan_href)}">${yuan_text}</a>`;
}
function yuan_form(yuan_selector, yuan_action) {
  yuan_el(yuan_selector).addEventListener('submit', async yuan_event => {
    yuan_event.preventDefault();
    const yuan_target = yuan_event.currentTarget;
    const yuan_submit = yuan_target.querySelector('button[type=submit]');
    if (yuan_submit) yuan_submit.disabled = true;
    yuan_status();
    try { await yuan_action(Object.fromEntries(new FormData(yuan_target)), yuan_target); }
    catch (yuan_error) { yuan_status(yuan_error.message); }
    finally { if (yuan_submit) yuan_submit.disabled = false; }
  });
}
const yuan_feedback = '<p id="yuan_status" role="status" class="yuan_status"></p>';
const yuan_links = [['index','首页'],['list','车票查询'],['orders','我的订单'],['guide','出行指南'],['assistant','行程助手']];
yuan_el('#yuan_header').className = 'yuan_header';
yuan_el('#yuan_header').innerHTML = `<div class="yuan_shell"><a href="/index.html" class="yuan_brand"><img src="/images/train.png" alt=""><span>铁旅通<small>RAIL JOURNEY</small></span></a>
<nav aria-label="主导航">${yuan_links.map(([yuan_path,yuan_label]) => `<a href="/${yuan_path}.html" ${yuan_path === yuan_page ? 'class="yuan_current" aria-current="page"' : ''}>${yuan_label}</a>`).join('')}</nav>
<div class="yuan_actions">${yuan_saved('user','') ? yuan_button('个人中心','/profile.html',true) : '<a href="/login.html">登录</a>' + yuan_button('注册','/register.html')}</div></div>`;
yuan_el('#yuan_footer').className = 'yuan_footer';
yuan_el('#yuan_footer').innerHTML = `<div class="yuan_shell"><div><strong>铁旅通</strong><p>《高级网页设计 I》课程项目 · 车次、票价与席位均为演示数据。</p></div>
<nav aria-label="页脚导航"><a href="/profile.html">个人中心</a><a href="/guide.html">出行指南</a><a href="/admin.html">后台管理</a><a href="/admin-login.html">后台登录</a><a href="/admin-register.html">后台注册</a></nav></div>
<button class="yuan_soft yuan_top" type="button" hidden>返回顶部 ↑</button>`;
const yuan_top = yuan_el('.yuan_top');
window.addEventListener('scroll', () => { yuan_top.hidden = window.scrollY < 250; }, { passive:true });
yuan_top.onclick = () => window.scrollTo({ top:0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
function yuan_trainForm(yuan_values, yuan_home) {
  return `<form id="yuan_search" class="yuan_stack" action="/list.html">
  <div class="yuan_fields">
  <label>出发地<input name="from" placeholder="城市、站名或拼音" list="yuan_fromHints" value="${yuan_esc(yuan_values.get('from') ?? (yuan_home ? '北京南' : ''))}"></label>
  <button class="yuan_soft yuan_swap" type="button" aria-label="交换出发地和到达地">⇄</button>
  <label>到达地<input name="to" placeholder="城市、站名或拼音" list="yuan_toHints" value="${yuan_esc(yuan_values.get('to') ?? (yuan_home ? '上海虹桥' : ''))}"></label>
  <label>出发日期<input type="date" name="date" min="${yuan_today()}" value="${yuan_esc(yuan_values.get('date') || yuan_today())}" required></label>
  <label ${yuan_values.get('return') ? '' : 'hidden'}>返程日期<input type="date" name="return" value="${yuan_esc(yuan_values.get('return'))}" ${yuan_values.get('return') ? 'required' : 'disabled'}></label>
  ${yuan_home ? '' : `<label>车次或车站<input name="q" placeholder="如 G1" value="${yuan_esc(yuan_values.get('q'))}"></label>`}
  <button type="submit" class="yuan_button ${yuan_home ? 'yuan_gold' : ''}">查询车票</button>
  </div><datalist id="yuan_fromHints"></datalist><datalist id="yuan_toHints"></datalist>
  <div class="yuan_meta"><label><input type="checkbox" name="fast" value="1" ${yuan_values.get('fast') === '1' ? 'checked' : ''}>高铁 / 动车</label><span id="yuan_history"></span></div>
  ${yuan_feedback}</form>`;
}
async function yuan_setupSearch() {
  const yuan_formElement = yuan_el('#yuan_search');
  const yuan_fields = yuan_formElement.elements;
  const yuan_renderHistory = () => {
    const yuan_history = yuan_saved('history', []);
    yuan_el('#yuan_history').innerHTML = yuan_history.length ? '最近查询　' + yuan_history.map(yuan_link => `<a href="/list.html?${yuan_esc(yuan_link.url)}">${yuan_esc(yuan_link.label)}</a>`).join('　') + '<button type="button" id="yuan_clear">清除</button>' : '';
    const yuan_clear = yuan_el('#yuan_clear');
    if (yuan_clear) yuan_clear.onclick = () => { yuan_save('history',[]); yuan_renderHistory(); };
  };
  yuan_renderHistory();
  const yuan_dateLimit = () => { yuan_fields.return.min = yuan_fields.date.value || yuan_today(); };
  yuan_fields.date.onchange = yuan_dateLimit;
  yuan_dateLimit();
  let yuan_choices = window.yuan_stations;
  const yuan_populate = (yuan_field, yuan_id) => {
    const yuan_search = yuan_field.value.trim().toLowerCase();
    yuan_el(yuan_id).innerHTML = yuan_choices.filter(yuan_station => !yuan_search || yuan_station.some(yuan_name => yuan_name.includes(yuan_search)))
      .slice(0, 12).map(yuan_station => `<option value="${yuan_esc(yuan_station[0])}"></option>`).join('');
  };
  for (const [yuan_name, yuan_id] of [['from','#yuan_fromHints'], ['to','#yuan_toHints']]) {
    const yuan_update = () => yuan_populate(yuan_fields[yuan_name], yuan_id);
    yuan_fields[yuan_name].addEventListener('input',yuan_update);
    yuan_fields[yuan_name].addEventListener('focus',yuan_update);
    yuan_update();
  }
  yuan_el('.yuan_swap').onclick = () => { [yuan_fields.from.value, yuan_fields.to.value] = [yuan_fields.to.value, yuan_fields.from.value]; };
  yuan_form('#yuan_search', yuan_data => {
    for (const yuan_name of ['from','to']) {
      const yuan_value = yuan_data[yuan_name].trim();
      const yuan_exact = yuan_choices.filter(yuan_station => yuan_station.slice(1).includes(yuan_value.toLowerCase()));
      yuan_data[yuan_name] = yuan_exact.length === 1 ? yuan_exact[0][0] : yuan_value;
    }
    if (yuan_page === 'index' && (!yuan_data.from || !yuan_data.to)) throw Error('请输入出发地和到达地');
    if (yuan_data.from && yuan_data.from === yuan_data.to) throw Error('出发地和到达地不能相同');
    const yuan_url = new URLSearchParams(Object.entries(yuan_data).filter(([,yuan_value]) => yuan_value)).toString();
    const yuan_label = [yuan_data.from,yuan_data.to].filter(Boolean).join(' → ') || yuan_data.q;
    if (yuan_label) yuan_save('history', [{url:yuan_url,label:yuan_label}, ...yuan_saved('history',[]).filter(yuan_old => yuan_old.label !== yuan_label)].slice(0, 3));
    location.href = '/list.html?' + yuan_url;
  });
  try {
    const yuan_stations = await yuan_api('/stations');
    const yuan_names = new Set(yuan_stations.map(yuan_station => yuan_station.yuan_name));
    yuan_choices = yuan_stations.map(yuan_station => [yuan_station.yuan_name,yuan_station.yuan_pinyin]).concat(window.yuan_stations.filter(yuan_item => !yuan_names.has(yuan_item[0])));
    for (const yuan_station of yuan_stations) {
      const yuan_original = window.yuan_stations.find(yuan_item => yuan_item[0] === yuan_station.yuan_name);
      if (yuan_original) yuan_choices.find(yuan_item => yuan_item[0] === yuan_station.yuan_name).push(yuan_original[2]);
    }
  } catch { /* 本地拼音词库仍可提供建议 */ }
}
function yuan_index() {
  const yuan_services = [['ticket','车票查询','查看车次、时间和余票','list'],['train','我的订单','查看或取消模拟预订','orders'],['guide','出行指南','购票、进站和乘车提示','guide'],['assistant','行程助手','按偏好规划铁路出行','assistant']];
  const yuan_highlights = [['乘着铁路，去远方','查车次、选路线，把下一站安排好。'],['下一站，说走就走','从跨城通勤到周末旅行，先选一趟合适的车。'],['周末上车，换个风景','从热门路线出发，找到下一段旅程。']];
  yuan_main.innerHTML = `<section class="yuan_hero"><div class="yuan_shell"><div class="yuan_intro"><div class="yuan_kicker">铁路出行</div><h1></h1><p></p></div>
  <div class="yuan_dots" aria-label="切换首页推荐">${yuan_highlights.map((_,yuan_index) => `<button type="button" aria-label="推荐 ${yuan_index+1}"></button>`).join('')}</div></div></section>
  <section class="yuan_shell yuan_booking" aria-label="出行查询">
  <div class="yuan_tabs yuan_servicesTabs"><button type="button" aria-pressed="true" data-service="tickets">车票</button><button type="button" aria-pressed="false" data-service="tools">常用查询</button><button type="button" aria-pressed="false" data-service="orders">退改签与订单</button></div>
  <div data-service-panel="tickets"><div class="yuan_tabs yuan_tripTabs"><button aria-pressed="true" type="button">单程</button><button aria-pressed="false" type="button">往返</button></div>
  ${yuan_trainForm(yuan_params,true)}</div>
  <div data-service-panel="tools" hidden><form class="yuan_fields" action="/list.html"><label>车次号<input name="q" required placeholder="如 G8015"></label><label>乘车日期<input type="date" name="date" min="${yuan_today()}" value="${yuan_today()}" required></label><button class="yuan_button" type="submit">查时刻和经停站</button>${yuan_button('出行指南','/guide.html',true)}</form></div>
  <div data-service-panel="orders" hidden><div class="yuan_row"><p>登录后可查询或取消模拟订单。</p>${yuan_button('查看我的订单','/orders.html')}</div></div></section>
  <section class="yuan_shell yuan_section"><div class="yuan_heading"><div><h2>出行服务</h2><p>从查车到上车，安排每一步。</p></div></div>
  <div class="yuan_cards">${yuan_services.map(([yuan_icon,yuan_title,yuan_desc,yuan_path]) => `<a class="yuan_card" href="/${yuan_path}.html"><img src="/images/${yuan_icon}.png" alt=""><span><strong>${yuan_title}</strong><small>${yuan_desc}</small></span></a>`).join('')}</div></section>
  <section class="yuan_shell yuan_section"><div class="yuan_heading"><div><h2>热门路线</h2><p>从常用线路开始查票。</p></div>${yuan_button('全部车次','/list.html',true)}</div>
  <div class="yuan_routes">${[['北京南','上海虹桥'],['大连北','沈阳北'],['广州南','深圳北']].map(([yuan_from,yuan_to]) => `<a class="yuan_card" href="/list.html?${new URLSearchParams({from:yuan_from,to:yuan_to})}"><strong>${yuan_from} → ${yuan_to}</strong><span>查车次 ↗</span></a>`).join('')}</div></section>
  <section class="yuan_shell yuan_section"><div class="yuan_heading"><h2>最新公告</h2>${yuan_button('全部公告','/guide.html',true)}</div>
  <div class="yuan_panel" id="yuan_homeNotices" aria-live="polite">正在加载公告…</div></section>`;
  yuan_api('/notices').then(yuan_notices => {
    yuan_el('#yuan_homeNotices').innerHTML = yuan_notices.slice(-3).reverse().map(yuan_notice =>
      `<details class="yuan_accordion"><summary>${yuan_esc(yuan_notice.yuan_title)}</summary><p>${yuan_esc(yuan_notice.yuan_body)}</p></details>`).join('') || '<p>暂无公告</p>';
  }).catch(() => { yuan_el('#yuan_homeNotices').textContent = '公告暂不可用。'; });
  const yuan_servicesTabs = yuan_all('[data-service]');
  yuan_servicesTabs.forEach(yuan_tab => { yuan_tab.onclick = () => {
    yuan_servicesTabs.forEach(yuan_other => yuan_other.setAttribute('aria-pressed',String(yuan_other === yuan_tab)));
    yuan_all('[data-service-panel]').forEach(yuan_panel => { yuan_panel.hidden = yuan_panel.dataset.servicePanel !== yuan_tab.dataset.service; });
  }; });
  const yuan_dots = yuan_all('.yuan_dots button');
  let yuan_active = 0;
  const yuan_show = (yuan_index) => {
    yuan_active = yuan_index;
    yuan_el('.yuan_intro h1').textContent = yuan_highlights[yuan_index][0];
    yuan_el('.yuan_intro p').textContent = yuan_highlights[yuan_index][1];
    yuan_dots.forEach((yuan_dot,yuan_i) => yuan_dot.setAttribute('aria-pressed', String(yuan_i === yuan_index)));
  };
  yuan_dots.forEach((yuan_dot,yuan_i) => { yuan_dot.onclick = () => yuan_show(yuan_i); });
  yuan_show(0);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setInterval(() => {
    if (!document.hidden && !yuan_el('.yuan_hero').matches(':hover') && !yuan_el('.yuan_dots').contains(document.activeElement)) yuan_show((yuan_active + 1) % yuan_highlights.length);
  }, 6500);
  const yuan_tabs = yuan_all('.yuan_tripTabs button');
  yuan_tabs.forEach((yuan_tab,yuan_index) => { yuan_tab.onclick = () => {
    yuan_tabs.forEach(yuan_other => yuan_other.setAttribute('aria-pressed',String(yuan_other === yuan_tab)));
    const yuan_return = yuan_el('[name=return]');
    yuan_return.disabled = yuan_index === 0;
    yuan_return.required = yuan_index === 1;
    yuan_return.closest('label').hidden = yuan_index === 0;
  }; });
  yuan_setupSearch();
}
async function yuan_list() {
  yuan_pageFrame('车票查询','选择日期和车站，或按车次号搜索。',`<div class="yuan_panel">${yuan_trainForm(yuan_params,false)}</div><div id="yuan_results" class="yuan_result" aria-live="polite">正在查询车次…</div>`);
  yuan_setupSearch();
  const yuan_date = yuan_params.get('date') || yuan_today();
  const yuan_return = yuan_params.get('return');
  const yuan_p = new URLSearchParams(yuan_params);
  const yuan_path = yuan_params.get('q') ? '/trains/search?' : '/trains?';
  const yuan_groups = [[yuan_date,yuan_p,yuan_return ? '去程' : '查询结果','page']];
  if (yuan_return) {
    const yuan_back = new URLSearchParams(yuan_params);
    yuan_back.set('from',yuan_params.get('to') || '');
    yuan_back.set('to',yuan_params.get('from') || '');
    yuan_back.set('date',yuan_return);
    yuan_back.set('page',yuan_params.get('backPage') || '1');
    yuan_groups.push([yuan_return,yuan_back,'返程','backPage']);
  }
  const yuan_html = await Promise.all(yuan_groups.map(async ([yuan_day,yuan_q,yuan_title,yuan_pageName]) => {
    const yuan_result = await yuan_api(yuan_path + yuan_q);
    const yuan_rows = yuan_result.list.map(yuan_train => `<article class="yuan_train">
    <div><strong>${yuan_esc(yuan_train.yuan_number)}</strong><small>二等座</small></div>
    <div><strong>${yuan_esc(yuan_train.yuan_departure)}</strong><small>${yuan_esc(yuan_train.yuan_origin)}</small></div>
    <div><strong>${yuan_esc(yuan_train.yuan_arrival)}</strong><small>${yuan_esc(yuan_train.yuan_destination)}</small></div>
    <div><span class="yuan_price">¥ ${yuan_esc(yuan_train.yuan_price)}</span><br><small>余票 ${yuan_train.yuan_remaining}</small></div>
    ${yuan_button('查看详情','/detail.html?' + new URLSearchParams({id:yuan_train.yuan_id,date:yuan_day}),true)}</article>`).join('');
    const yuan_number = Number(yuan_q.get('page')) || 1;
    const yuan_pages = Math.max(1, Math.ceil(yuan_result.total / 6));
    const yuan_url = yuan_n => '/list.html?' + new URLSearchParams({...Object.fromEntries(yuan_params),[yuan_pageName]:yuan_n});
    return `<div class="yuan_heading yuan_controls"><h2>${yuan_title} <small>${yuan_esc(yuan_day)}</small></h2><p>共 ${yuan_result.total} 个车次</p></div>${yuan_rows || '<p class="yuan_note">没有找到符合条件的车次。可清空部分条件后重新查询。</p>'}
    <div class="yuan_row">${yuan_number > 1 ? yuan_button('上一页',yuan_url(yuan_number-1),true) : ''}<span>第 ${yuan_number} / ${yuan_pages} 页</span>${yuan_number < yuan_pages ? yuan_button('下一页',yuan_url(yuan_number+1),true) : ''}</div>`;
  }));
  yuan_el('#yuan_results').innerHTML = yuan_html.join('');
}
async function yuan_detail() {
  const yuan_id = yuan_params.get('id');
  if (!/^\d+$/.test(yuan_id || '')) throw Error('请先选择一个车次');
  const yuan_day = yuan_params.get('date') || yuan_today();
  const yuan_train = await yuan_api('/trains/' + yuan_id + '?' + new URLSearchParams({date:yuan_day}));
  yuan_pageFrame(`${yuan_esc(yuan_train.yuan_number)}　${yuan_esc(yuan_train.yuan_origin)} → ${yuan_esc(yuan_train.yuan_destination)}`, '乘车日期 ' + yuan_esc(yuan_day),
    `<section class="yuan_panel yuan_stack"><div class="yuan_train"><div>发车<strong>${yuan_esc(yuan_train.yuan_departure)}</strong></div><div>到达<strong>${yuan_esc(yuan_train.yuan_arrival)}</strong></div><div>二等座<strong class="yuan_price">¥ ${yuan_esc(yuan_train.yuan_price)}</strong></div><div>剩余席位<strong>${yuan_train.yuan_remaining}</strong></div></div>
    <h2>经停车站</h2><ol class="yuan_timeline">${yuan_train.yuan_stops.split('、').map(yuan_stop => `<li>${yuan_esc(yuan_stop)}</li>`).join('')}</ol>
    <p class="yuan_note">预订将生成本地模拟订单，无需支付。</p>
    <form id="yuan_book" class="yuan_row"><button class="yuan_button" type="submit" ${yuan_train.yuan_remaining <= 0 || yuan_day < yuan_today() ? 'disabled' : ''}>模拟预订</button>${yuan_button('返回查询','/list.html',true)}${yuan_feedback}</form></section>`);
  yuan_form('#yuan_book', async () => {
    try { await yuan_api('/orders','POST',{train:Number(yuan_id),date:yuan_day}); location.href='/orders.html'; }
    catch (yuan_error) { if (!yuan_loginRequired(yuan_error)) throw yuan_error; }
  });
}
function yuan_authPage() {
  const yuan_register = yuan_page.endsWith('register');
  const yuan_admin = yuan_scope === 'admin';
  const yuan_prefix = yuan_admin ? 'admin-' : '';
  const yuan_action = yuan_register ? '注册' : '登录';
  yuan_pageFrame((yuan_admin ? '后台' : '') + yuan_action, yuan_admin ? '管理车次、车站与出行公告。' : '登录后可预订车票并查看订单。',
    `<form class="yuan_panel yuan_form" id="yuan_auth">
    ${yuan_register ? '<label>昵称<input name="name" required maxlength="50" autocomplete="nickname"></label>' : ''}
    <label>账号<input name="username" required minlength="3" maxlength="40" pattern="[A-Za-z0-9_]{3,40}" autocomplete="username" placeholder="字母、数字或下划线"></label>
    <label>密码<input type="password" name="password" required minlength="8" maxlength="72" autocomplete="${yuan_register ? 'new-password' : 'current-password'}"></label>
    ${yuan_register ? '<label>确认密码<input name="confirm" type="password" required maxlength="72" autocomplete="new-password"></label>' : ''}
    ${yuan_register && yuan_admin ? '<label>管理员邀请码<input name="invite" type="password" required maxlength="200" autocomplete="off"></label>' : ''}
    ${yuan_feedback}<button class="yuan_button" type="submit">${yuan_action}</button>
    <div class="yuan_row">${yuan_button(yuan_register ? '已有账号，去登录' : '尚无账号，去注册','/' + yuan_prefix + (yuan_register ? 'login' : 'register') + '.html' + location.search,true)}</div></form>`, true);
  yuan_form('#yuan_auth', async yuan_data => {
    if (yuan_register && yuan_data.password !== yuan_data.confirm) throw Error('两次输入的密码不一致');
    delete yuan_data.confirm;
    const yuan_response = await yuan_api((yuan_admin ? '/admin/' : '/auth/') + (yuan_register ? 'register' : 'login'), 'POST', yuan_data);
    yuan_save(yuan_scope,yuan_response.token);
    const yuan_next = yuan_params.get('next') || '';
    const yuan_allowed = yuan_admin ? /^\/admin\.html$/ : /^\/(profile|detail|orders|index|list)\.html(?:\?.*)?$/;
    location.href = yuan_allowed.test(yuan_next) ? yuan_next : (yuan_admin ? '/admin.html' : '/profile.html');
  });
}
async function yuan_profile() {
  const yuan_user = await yuan_api('/me');
  yuan_pageFrame('个人中心','管理资料、查看预订和行程。',`<form class="yuan_panel yuan_form" id="yuan_profile">
  <label>账号<input disabled value="${yuan_esc(yuan_user.yuan_username)}"></label>
  <label>昵称<input name="name" required maxlength="50" value="${yuan_esc(yuan_user.yuan_name)}"></label>
  ${yuan_feedback}<div class="yuan_row"><button class="yuan_button" type="submit">保存资料</button>${yuan_button('我的订单','/orders.html',true)}<button class="yuan_soft" id="yuan_logout" type="button">退出登录</button></div></form>`,true);
  yuan_form('#yuan_profile', async yuan_data => { await yuan_api('/me','PATCH',yuan_data); yuan_status('资料已保存'); });
  yuan_el('#yuan_logout').onclick = async () => {
    try { await yuan_api('/auth/logout','POST'); }
    catch (yuan_error) { if (yuan_error.status !== 401) return yuan_status(yuan_error.message); }
    yuan_save('user',''); location.href='/index.html';
  };
}
async function yuan_orders() {
  const yuan_list = await yuan_api('/orders');
  yuan_pageFrame('我的订单','管理已预订的模拟铁路行程。',`<div class="yuan_panel yuan_stack">${yuan_feedback}
    ${yuan_list.length ? yuan_list.map(yuan_order => `<article class="yuan_panel yuan_heading"><div><strong>${yuan_esc(yuan_order.yuan_snapshot)}</strong><p>${yuan_esc(yuan_order.yuan_date)}　¥ ${yuan_esc(yuan_order.yuan_price)}　${yuan_order.yuan_active ? '已预订' : '已取消'}</p></div>${yuan_order.yuan_active ? `<button type="button" class="yuan_soft" data-order="${yuan_order.yuan_id}">取消订单</button>` : ''}</article>`).join('') : '<p>还没有订单。</p>'}
    <div>${yuan_button('查询车票','/list.html')}</div></div>`);
  yuan_all('[data-order]').forEach(yuan_buttonElement => { yuan_buttonElement.onclick = async () => {
    if (!confirm('确定取消这张模拟车票？')) return;
    yuan_buttonElement.disabled = true;
    try { await yuan_api('/orders/' + yuan_buttonElement.dataset.order,'DELETE'); await yuan_orders(); }
    catch (yuan_error) { yuan_buttonElement.disabled=false; if (!yuan_loginRequired(yuan_error)) yuan_status(yuan_error.message); }
  }; });
}
async function yuan_guide() {
  const yuan_items = await yuan_api('/notices');
  yuan_pageFrame('出行指南','查阅购票、订单和乘车常见问题。',`<div class="yuan_panel">
    <div class="yuan_tabs">${['全部',...new Set(yuan_items.map(yuan_item => yuan_item.yuan_category))].map((yuan_category,yuan_index) =>
    `<button type="button" aria-pressed="${yuan_index === 0}" data-category="${yuan_esc(yuan_category)}">${yuan_esc(yuan_category)}</button>`).join('')}</div>
    ${yuan_items.map(yuan_item => `<details class="yuan_accordion" data-notice="${yuan_esc(yuan_item.yuan_category)}"><summary>${yuan_esc(yuan_item.yuan_title)}</summary><p>${yuan_esc(yuan_item.yuan_body)}</p></details>`).join('')}</div>`);
  yuan_all('[data-category]').forEach(yuan_tab => { yuan_tab.onclick = () => {
    yuan_all('[data-category]').forEach(yuan_other => yuan_other.setAttribute('aria-pressed',String(yuan_other === yuan_tab)));
    yuan_all('[data-notice]').forEach(yuan_notice => { yuan_notice.hidden = yuan_tab.dataset.category !== '全部' && yuan_notice.dataset.notice !== yuan_tab.dataset.category; });
  }; });
}
function yuan_assistant() {
  yuan_pageFrame('行程助手','告诉助手你想去哪里、什么时候出发，以及有哪些偏好。',`<form class="yuan_panel yuan_form" id="yuan_assistant">
    <label>你的出行问题<textarea name="question" required maxlength="500" placeholder="例如：周六从大连去沈阳，下午才有空，行程怎么安排？"></textarea></label>
    ${yuan_feedback}<button class="yuan_button" type="submit">生成行程建议</button>
    <p class="yuan_note yuan_answer" id="yuan_answer" aria-live="polite" hidden></p></form>`,true);
  yuan_form('#yuan_assistant', async yuan_data => {
    const yuan_answer = yuan_el('#yuan_answer');
    yuan_answer.hidden = false;
    yuan_answer.textContent = '正在生成建议…';
    try { yuan_answer.textContent = (await yuan_api('/assistant','POST',yuan_data)).answer; }
    catch (yuan_error) { yuan_answer.hidden = true; throw yuan_error; }
  });
}
const yuan_renderers = {index:yuan_index,list:yuan_list,detail:yuan_detail,profile:yuan_profile,orders:yuan_orders,guide:yuan_guide,assistant:yuan_assistant,login:yuan_authPage,register:yuan_authPage,'admin-login':yuan_authPage,'admin-register':yuan_authPage};
const yuan_render = yuan_renderers[yuan_page];
if (yuan_render) Promise.resolve().then(yuan_render).catch(yuan_error => {
  if (!(['orders','profile'].includes(yuan_page) && yuan_loginRequired(yuan_error))) {
    if (yuan_el('#yuan_results')) yuan_el('#yuan_results').textContent = yuan_error.message;
    else yuan_pageFrame('页面暂不可用',yuan_esc(yuan_error.message),`<div class="yuan_panel">${yuan_button('返回首页','/index.html')}</div>`,true);
  }
});
