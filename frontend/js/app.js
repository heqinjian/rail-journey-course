/* 何秦剑 | 24001010418 | 2026-12-07 | Doubao */
'use strict';
const he_page = document.body.dataset.page;
const he_main = document.querySelector('#he_main');
const he_params = new URLSearchParams(location.search);
const he_today = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Shanghai' }).format(new Date());
const he_el = (he_selector, he_root = document) => he_root.querySelector(he_selector);
const he_all = (he_selector, he_root = document) => [...he_root.querySelectorAll(he_selector)];
const he_esc = (he_value) => String(he_value ?? '').replace(/[&<>"']/g, he_char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[he_char]));
const he_saved = (he_key, he_default) => {
  try { return JSON.parse(localStorage.getItem('he_' + he_key)) ?? he_default; }
  catch { return he_default; }
};
const he_save = (he_key, he_value) => localStorage.setItem('he_' + he_key, JSON.stringify(he_value));
const he_scope = he_page.startsWith('admin') ? 'admin' : 'user';

async function he_api(he_path, he_method = 'GET', he_body) {
  try {
    const he_token = he_saved(he_scope, '') || '';
    const he_response = await fetch('/api' + he_path, {
      method: he_method,
      headers: { ...(he_token ? { Authorization: 'Bearer ' + he_token } : {}), ...(he_body ? { 'Content-Type': 'application/json' } : {}) },
      ...(he_body ? { body: JSON.stringify(he_body) } : {})
    });
    const he_result = await he_response.json();
    if (he_result.code !== 0) throw Object.assign(Error(he_result.msg), { status: he_response.status });
    return he_result.data;
  } catch (he_error) {
    console.error(he_method, he_path, he_error.message);
    throw he_error;
  }
}
function he_loginRequired(he_error) {
  if (he_error.status !== 401 && he_error.status !== 403) return false;
  he_save(he_scope, '');
  location.href = (he_scope === 'admin' ? '/admin-login.html' : '/login.html') + '?' +
    new URLSearchParams({ next: location.pathname + location.search });
  return true;
}
function he_status(he_message = '') { const he_target = he_el('#he_status'); if (he_target) he_target.textContent = he_message; }
function he_toast(he_message) {
  let he_box = he_el('.he_toast');
  if (!he_box) { he_box = document.createElement('div'); he_box.className = 'he_toast'; document.body.appendChild(he_box); }
  he_box.textContent = he_message;
  he_box.classList.add('show');
  clearTimeout(he_toast.he_timer);
  he_toast.he_timer = setTimeout(() => he_box.classList.remove('show'), 2200);
}
function he_dialog(he_title, he_lines, he_onOk) {
  const he_mask = document.createElement('div');
  he_mask.className = 'he_mask';
  he_mask.innerHTML = `<div class="he_popup"><h3>${he_esc(he_title)}</h3><div class="he_popupBd">${he_lines.map(he_line => `<p>${he_esc(he_line)}</p>`).join('')}</div><div class="he_popupFt"><a href="javascript:;" class="he_button">确 定</a></div></div>`;
  document.body.appendChild(he_mask);
  const he_close = () => { he_mask.remove(); if (he_onOk) he_onOk(); };
  he_mask.addEventListener('click', he_event => { if (he_event.target === he_mask || he_event.target.closest('.he_button')) he_close(); });
}
function he_crumb(he_path) {
  return `<div class="he_crumb"><a href="/index.html">首页</a>${he_path.split('>').map(he_part => `<span>&gt;</span><span>${he_esc(he_part.trim())}</span>`).join('')}</div>`;
}
function he_pageFrame(he_title, he_crumbText, he_content, he_narrow = false) {
  document.title = he_title + ' - 中国铁路12306';
  he_main.innerHTML = `<section class="he_shell he_page ${he_narrow ? 'he_narrow' : ''}">${he_crumb(he_crumbText || he_title)}<div class="he_pageHead"><h1>${he_title}</h1><span class="he_pageSub">中国铁路12306 · 铁路出行服务</span></div>${he_content}</section>`;
}
function he_button(he_text, he_href, he_soft = false) {
  return `<a class="${he_soft ? 'he_soft' : 'he_button'}" href="${he_esc(he_href)}">${he_text}</a>`;
}
function he_form(he_selector, he_action) {
  const he_target = he_el(he_selector);
  if (!he_target) return;
  he_target.addEventListener('submit', async he_event => {
    he_event.preventDefault();
    const he_submit = he_target.querySelector('button[type=submit]');
    if (he_submit) he_submit.disabled = true;
    he_status();
    try { await he_action(Object.fromEntries(new FormData(he_target)), he_target); }
    catch (he_error) { he_status(he_error.message); }
    finally { if (he_submit) he_submit.disabled = false; }
  });
}
const he_feedback = '<p id="he_status" role="status" class="he_status"></p>';

/* ======================= 官网式页头 ======================= */
const he_navGroups = [
  { label: '首页', href: '/index.html' },
  {
    label: '车票', items: [
      ['单程', '/list.html'], ['往返', '/list.html?round=1'], ['中转换乘', '/transfer.html'],
      ['计次·定期票', '/commuter.html'], ['购票预填', '/prefilled.html'], ['火车票订单', '/orders.html']
    ]
  },
  {
    label: '团购服务', items: [
      ['学生团体', '/info.html?type=groupStudent'], ['务工人员团体', '/info.html?type=groupWorker'],
      ['铁路旅游', '/info.html?type=tourism'], ['旅游专列', '/info.html?type=tourism']
    ]
  },
  {
    label: '会员服务', items: [
      ['会员中心', '/member.html'], ['积分账户', '/member.html#points'], ['积分兑换', '/member.html#exchange'],
      ['会员专享', '/member.html#benefit']
    ]
  },
  {
    label: '站车服务', items: [
      ['重点旅客预约', '/service.html?type=special'], ['遗失物品查找', '/service.html?type=lost'],
      ['接送站服务', '/service.html?type=pickup'], ['约车服务', '/service.html?type=car'],
      ['便民托运', '/service.html?type=luggage'], ['车站引导', '/service.html?type=station'],
      ['动车组介绍', '/info.html?type=trainIntro'], ['站车风采', '/service.html?type=scenery'],
      ['行程助手', '/assistant.html']
    ]
  },
  {
    label: '商旅服务', items: [
      ['餐饮·特产', '/dining.html'], ['我的餐饮·特产', '/dining.html'], ['铁路保险', '/info.html?type=insurance'],
      ['铁路旅游', '/info.html?type=tourism'], ['雪具快运', '/service.html?type=ski'],
      ['中铁银通卡', '/info.html?type=ztCard'], ['国际列车', '/info.html?type=international'], ['电子发票', '/invoice.html']
    ]
  },
  {
    label: '出行指南', items: [
      ['帮助中心', '/help.html'], ['购票须知', '/info.html?type=onlineBooking'], ['退票说明', '/info.html?type=onlineRefund'],
      ['改签规则', '/info.html?type=changeRule'], ['行李规定', '/info.html?type=luggage'],
      ['乘车须知', '/info.html?type=enterExit'], ['信用信息', '/credit.html'], ['最新公告', '/notice.html']
    ]
  },
  {
    label: '信息查询', items: [
      ['时刻表', '/query.html?type=timetable'], ['公布票价', '/query.html?type=price'], ['检票口', '/query.html?type=checkin'],
      ['起售时间', '/query.html?type=sale'], ['列车状态', '/query.html?type=status'], ['代售点', '/query.html?type=agency'],
      ['客服电话', '/query.html?type=phone'], ['天气', '/query.html?type=weather'], ['正晚点', '/query.html?type=ontime'],
      ['交通查询', '/query.html?type=jiaotong']
    ]
  }
];
const he_pageGroup = {
  list: '车票', transfer: '车票', commuter: '车票', prefilled: '车票', detail: '车票', query: '信息查询',
  member: '会员服务', service: '站车服务', assistant: '站车服务', dining: '商旅服务',
  guide: '出行指南', help: '出行指南', info: '出行指南', notice: '出行指南', credit: '出行指南'
};
he_el('#he_header').className = 'he_ofChrome';
const he_headerName = he_saved('name', '');
const he_navHTML = () => he_navGroups.map(he_group => {
  const he_isCurrent = (he_pageGroup[he_page] || '') === he_group.label;
  const he_href = he_group.items ? he_group.items[0][1] : he_group.href;
  const he_caret = he_group.items ? '<b class="he_ofCaret"></b>' : '';
  const he_sub = he_group.items ? `<div class="he_ofNavBd">${he_group.items.map(([he_text, he_link]) => `<a href="${he_link}">${he_text}</a>`).join('')}</div>` : '';
  return `<li class="he_ofNavItem${he_isCurrent ? ' is-current' : ''}"><a class="he_ofNavHd" href="${he_href}">${he_group.label}${he_caret}</a>${he_sub}</li>`;
}).join('');
he_el('#he_header').innerHTML = `
<div class="he_ofHead">
  <div class="he_ofWrap he_ofHeadCon">
    <h1 class="he_ofLogo"><a href="/index.html" aria-label="中国铁路12306"><img src="/images/official/common/logo.png" alt="中国铁路12306"></a></h1>
    <div class="he_ofHeadDecor" aria-hidden="true"></div>
    <form class="he_ofSearch" id="he_headSearch" role="search">
      <input name="q" aria-label="搜索车票、餐饮、常旅客、相关规章" placeholder="搜索车票、餐饮、常旅客、相关规章">
      <button type="submit" aria-label="搜索"><i class="he_ofIcoSearch"></i></button>
    </form>
    <ul class="he_ofMenu">
      <li><a href="javascript:;" id="he_a11y">无障碍</a></li>
      <li class="he_ofSep">|</li>
      <li><a href="javascript:;" id="he_elderly">敬老版</a></li>
      <li class="he_ofSep">|</li>
      <li class="he_ofHasChild"><a href="https://www.12306.cn/en/index.html" target="_blank" rel="noopener">English<b class="he_ofCaret"></b></a><ul class="he_ofSub"><li><a href="https://www.12306.cn/en/index.html" target="_blank" rel="noopener">English</a></li></ul></li>
      <li class="he_ofSep">|</li>
      <li class="he_ofHasChild"><a href="/profile.html">我的12306<b class="he_ofCaret"></b></a><ul class="he_ofSub"><li><a href="/profile.html">我的12306</a></li><li><a href="/orders.html">火车票订单</a></li><li><a href="/account.html?tab=passengers">乘车人</a></li><li><a href="/member.html">会员积分</a></li><li><a href="/account.html?tab=security">账户安全</a></li>${he_saved('user', '') ? '<li><a href="javascript:;" id="he_headLogout">退出登录</a></li>' : ''}</ul></li>
      <li class="he_ofSep">|</li>
      <li class="he_ofLogin">${he_saved('user', '') ? `<a href="/profile.html">${he_headerName ? he_esc(he_headerName) : '已登录用户'}</a>` : '<a href="/login.html">登录</a><a class="he_ofReg" href="/register.html">注册</a>'}</li>
    </ul>
  </div>
  <div class="he_ofNavBox"><div class="he_ofWrap"><ul class="he_ofNav">${he_navHTML()}</ul></div></div>
</div>`;
const he_qr = (he_label, he_src, he_extra = '') => `<li><h2 class="he_ofFootTit">${he_label}</h2><div class="he_ofCodePic"><img class="he_ofQr" src="${he_src}" alt="${he_label}">${he_extra}</div></li>`;
he_el('#he_footer').className = 'he_ofFooter';
he_el('#he_footer').innerHTML = `
<div class="he_ofWrap he_ofFootCon">
  <div class="he_ofFootLinks">
    <h2 class="he_ofFootTit">友情链接</h2>
    <ul>
      <li><a href="https://www.china-railway.com.cn/" target="_blank" rel="noopener"><img src="/images/official/common/link01.png" alt="中国国家铁路集团有限公司"></a></li>
      <li><a href="https://www.china-ric.com.cn/" target="_blank" rel="noopener"><img src="/images/official/common/link02.png" alt="中国铁路财产保险自保有限公司"></a></li>
      <li><a href="https://www.95306.cn/" target="_blank" rel="noopener"><img src="/images/official/common/link03.png" alt="中国铁路95306网"></a></li>
      <li><a href="https://www.cre.cn/" target="_blank" rel="noopener"><img src="/images/official/common/link04.png" alt="中铁快运股份有限公司"></a></li>
    </ul>
  </div>
  <ul class="he_ofFootCode">
    ${he_qr('中国铁路官方微信', '/images/official/common/zgtlwb.png')}
    ${he_qr('中国铁路官方微博', '/images/official/common/zgtlwx.png')}
    ${he_qr('12306 公众号', '/images/official/common/public.png')}
    ${he_qr('铁路12306', '/images/official/common/download.png', '<div class="he_ofCodeTips">官方APP下载，目前铁路未授权其他网站或APP开展类似服务内容，敬请广大用户注意。</div>')}
  </ul>
</div>
<div class="he_ofCopy">
  <p>版权所有©2008-2027　中国铁道科学研究院集团有限公司　技术支持：铁旅科技有限公司</p>
  <p><span class="he_ofGongan"><img src="/images/official/common/gongan.png" alt="京公网安备"></span><a href="http://www.beian.gov.cn/portal/registerSystemInfo?recordcode=11010802038392" target="_blank" rel="noopener">京公网安备 11010802038392号</a>　|　<a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener">京ICP备05020493号-4</a>　|　ICP证：京B2-20202537</p>
  <a class="he_ofA11yBtn" href="javascript:;" title="适老化无障碍服务"><img src="/images/official/common/footer-slh.jpg" alt="适老化无障碍服务"></a>
</div>`;
const he_top = document.createElement('button');
he_top.type = 'button';
he_top.className = 'he_soft he_top';
he_top.setAttribute('aria-label', '返回顶部');
he_top.textContent = '↑';
he_top.hidden = true;
document.body.appendChild(he_top);
window.addEventListener('scroll', () => { he_top.hidden = window.scrollY < 300; }, { passive: true });
he_top.onclick = () => window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });

function he_bindHeader() {
  const he_search = he_el('#he_headSearch');
  if (he_search) he_search.addEventListener('submit', he_event => {
    he_event.preventDefault();
    const he_q = he_search.elements.q.value.trim();
    if (!he_q) return he_toast('请输入要搜索的内容');
    if (/公告|通知/.test(he_q)) return void (location.href = '/notice.html');
    if (/规章|帮助|退票|改签|行李/.test(he_q)) return void (location.href = '/help.html');
    if (/积分|会员/.test(he_q)) return void (location.href = '/member.html');
    location.href = '/list.html?' + new URLSearchParams({ q: he_q });
  });
  he_all('.he_navItem>a').forEach(he_link => {
    he_link.addEventListener('click', he_event => {
      const he_item = he_link.parentElement;
      if (he_item.querySelector('.he_dropdown') && !he_item.classList.contains('open')) {
        he_event.preventDefault();
        he_all('.he_navItem').forEach(he_other => he_other.classList.remove('open'));
        he_item.classList.add('open');
      }
    });
  });
  document.addEventListener('click', he_event => { if (!he_event.target.closest('.he_navItem')) he_all('.he_navItem').forEach(he_item => he_item.classList.remove('open')); });
  const he_logout = he_el('#he_headLogout');
  if (he_logout) he_logout.onclick = async () => {
    try { await he_api('/auth/logout', 'POST'); } catch { /* 已失效同样退出 */ }
    he_save('user', ''); he_save('name', ''); location.href = '/index.html';
  };
  const he_a11y = he_el('#he_a11y');
  if (he_a11y) he_a11y.onclick = () => { document.body.classList.toggle('he_access'); he_toast(document.body.classList.contains('he_access') ? '已开启大字模式' : '已恢复标准显示'); };
  const he_elderly = he_el('#he_elderly');
  if (he_elderly) he_elderly.onclick = () => { document.body.classList.toggle('he_elderly'); he_toast(document.body.classList.contains('he_elderly') ? '已切换敬老版' : '已恢复标准版'); };
}
he_bindHeader();

/* ======================= 车票查询表单 ======================= */
function he_trainForm(he_values, he_home) {
  const he_isRound = he_values.get('round') === '1' || Boolean(he_values.get('return'));
  return `<form id="he_search" class="he_stack" action="/list.html">
  ${he_home ? '' : `<div class="he_tabs he_tripTabs"><button type="button" data-mode="single" aria-pressed="${he_isRound ? 'false' : 'true'}">单程</button><button type="button" data-mode="round" aria-pressed="${he_isRound ? 'true' : 'false'}">往返</button></div>`}
  <div class="he_fields">
  <label>出发地<input name="from" placeholder="城市、站名或拼音" list="he_fromHints" value="${he_esc(he_values.get('from') ?? (he_home ? '北京南' : ''))}"></label>
  <button class="he_soft he_swap" type="button" aria-label="交换出发地和到达地">⇄</button>
  <label>到达地<input name="to" placeholder="城市、站名或拼音" list="he_toHints" value="${he_esc(he_values.get('to') ?? (he_home ? '上海虹桥' : ''))}"></label>
  <label>出发日期<input type="date" name="date" min="${he_today()}" value="${he_esc(he_values.get('date') || he_today())}" required></label>
  <label ${he_isRound ? '' : 'hidden'}>返程日期<input type="date" name="return" value="${he_esc(he_values.get('return'))}" ${he_isRound ? 'required' : 'disabled'}></label>
  ${he_home ? '' : `<label>车次或车站<input name="q" placeholder="如 G1" value="${he_esc(he_values.get('q'))}"></label>`}
  <button type="submit" class="he_button ${he_home ? 'he_gold' : ''}">${he_isRound ? '查询往返票' : '查询车票'}</button>
  </div><datalist id="he_fromHints"></datalist><datalist id="he_toHints"></datalist>
  <div class="he_meta"><label><input type="checkbox" name="fast" value="1" ${he_values.get('fast') === '1' ? 'checked' : ''}>高铁 / 动车</label><span id="he_history"></span></div>
  ${he_feedback}</form>`;
}
async function he_setupSearch() {
  const he_formElement = he_el('#he_search');
  if (!he_formElement) return;
  const he_fields = he_formElement.elements;
  const he_renderHistory = () => {
    const he_history = he_saved('history', []);
    const he_box = he_el('#he_history');
    if (!he_box) return;
    he_box.innerHTML = he_history.length ? '最近查询　' + he_history.map(he_link => `<a href="/list.html?${he_esc(he_link.url)}">${he_esc(he_link.label)}</a>`).join('　') + '<button type="button" id="he_clear">清除</button>' : '';
    const he_clear = he_el('#he_clear');
    if (he_clear) he_clear.onclick = () => { he_save('history', []); he_renderHistory(); };
  };
  he_renderHistory();
  const he_dateLimit = () => { he_fields.return.min = he_fields.date.value || he_today(); };
  he_fields.date.onchange = he_dateLimit;
  he_dateLimit();
  const he_toggle = (he_round) => {
    he_fields.return.closest('label').hidden = !he_round;
    he_fields.return.disabled = !he_round;
    he_fields.return.required = he_round;
  };
  he_toggle(he_params.get('round') === '1' || Boolean(he_params.get('return')));
  he_all('[data-mode]', he_formElement).forEach(he_mode => {
    he_mode.onclick = () => {
      he_all('[data-mode]', he_formElement).forEach(he_other => he_other.setAttribute('aria-pressed', String(he_other === he_mode)));
      he_toggle(he_mode.dataset.mode === 'round');
    };
  });
  let he_choices = window.he_stations;
  const he_populate = (he_field, he_id) => {
    const he_search = he_field.value.trim().toLowerCase();
    he_el(he_id).innerHTML = he_choices.filter(he_station => !he_search || he_station.some(he_name => he_name.includes(he_search)))
      .slice(0, 12).map(he_station => `<option value="${he_esc(he_station[0])}"></option>`).join('');
  };
  for (const [he_name, he_id] of [['from', '#he_fromHints'], ['to', '#he_toHints']]) {
    const he_update = () => he_populate(he_fields[he_name], he_id);
    he_fields[he_name].addEventListener('input', he_update);
    he_fields[he_name].addEventListener('focus', he_update);
    he_update();
  }
  const he_swap = he_el('.he_swap');
  if (he_swap) he_swap.onclick = () => { [he_fields.from.value, he_fields.to.value] = [he_fields.to.value, he_fields.from.value]; };
  he_form('#he_search', he_data => {
    for (const he_name of ['from', 'to']) {
      const he_value = he_data[he_name].trim();
      const he_exact = he_choices.filter(he_station => he_station.slice(1).includes(he_value.toLowerCase()));
      he_data[he_name] = he_exact.length === 1 ? he_exact[0][0] : he_value;
    }
    if (he_data.from && he_data.from === he_data.to) throw Error('出发地和到达地不能相同');
    if (!he_data.from && !he_data.q) throw Error('请输入出发地');
    if (!he_data.to && !he_data.q) throw Error('请输入到达地');
    if (he_data.mode === 'round' && !he_data.return) throw Error('请选择返程日期');
    delete he_data.mode;
    if (he_data.return) he_data.round = '1';
    const he_url = new URLSearchParams(Object.entries(he_data).filter(([, he_value]) => he_value)).toString();
    const he_label = [he_data.from, he_data.to].filter(Boolean).join(' → ') || he_data.q;
    if (he_label) he_save('history', [{ url: he_url, label: he_label }, ...he_saved('history', []).filter(he_old => he_old.label !== he_label)].slice(0, 3));
    location.href = '/list.html?' + he_url;
  });
  try {
    const he_stations = await he_api('/stations');
    const he_names = new Set(he_stations.map(he_station => he_station.he_name));
    he_choices = he_stations.map(he_station => [he_station.he_name, he_station.he_pinyin]).concat(window.he_stations.filter(he_item => !he_names.has(he_item[0])));
    for (const he_station of he_stations) {
      const he_original = window.he_stations.find(he_item => he_item[0] === he_station.he_name);
      if (he_original) he_choices.find(he_item => he_item[0] === he_station.he_name).push(he_original[2]);
    }
  } catch { /* 本地词库仍可用 */ }
}

/* ======================= 车票列表 ======================= */
function he_offsetDate(he_value, he_offset) {
  const he_day = new Date(he_value + 'T00:00:00Z');
  if (Number.isNaN(he_day.getTime())) return he_today();
  he_day.setUTCDate(he_day.getUTCDate() + he_offset);
  return he_day.toISOString().slice(0, 10);
}
function he_resultUrl(he_changes = {}) {
  const he_query = new URLSearchParams(he_params);
  for (const [he_key, he_value] of Object.entries(he_changes)) {
    if (he_value) he_query.set(he_key, he_value);
    else he_query.delete(he_key);
  }
  return '/list.html?' + he_query;
}
function he_minutesText(he_minutes) {
  const he_h = Math.floor(he_minutes / 60), he_m = he_minutes % 60;
  return (he_h ? he_h + '小时' : '') + (he_m ? he_m + '分' : (he_h ? '' : '0分'));
}
function he_calcDuration(he_from, he_to) {
  const he_hm = he_text => String(he_text || '').split(':').map(Number);
  const [he_h1, he_m1] = he_hm(he_from), [he_h2, he_m2] = he_hm(he_to);
  let he_diff = he_h2 * 60 + he_m2 - (he_h1 * 60 + he_m1);
  if (he_diff < 0) he_diff += 1440;
  return he_diff;
}
function he_money(he_value) { return '¥' + Number(he_value).toFixed(0); }
function he_seatTd(he_base, he_mult, he_stock, he_show) {
  if (!he_show) return '<td class="he_seatEmpty">—</td>';
  const he_price = Math.round(Number(he_base) * he_mult);
  return `<td class="he_seatPrice"><b>¥${he_price}</b><small>${he_stock > 0 ? he_stock + '张' : '无票'}</small></td>`;
}
function he_filterTrains(he_list, he_q) {
  const he_type = he_q.get('type') || '';
  const he_group = he_q.get('group') || '';
  const he_depart = he_q.get('depart') || '';
  const he_arrive = he_q.get('arrive') || '';
  const he_time = he_q.get('time') || '';
  return he_list.filter(he_train => {
    if (he_type && !he_train.he_number.startsWith(he_type)) return false;
    if (he_group === '复兴号' && !he_train.he_number.startsWith('G')) return false;
    if (he_group === '动车组' && !/^[DC]/.test(he_train.he_number)) return false;
    if (he_depart && he_train.he_origin !== he_depart) return false;
    if (he_arrive && he_train.he_destination !== he_arrive) return false;
    if (he_time) {
      const he_hm = Number(he_train.he_departure.replace(':', ''));
      if (/^\d{8}$/.test(he_time)) {
        const he_start = Number(he_time.slice(0, 4)), he_end = Number(he_time.slice(4));
        if (he_start <= he_end && (he_hm < he_start || he_hm >= he_end)) return false;
        if (he_start > he_end && he_hm >= he_start && he_hm < he_end) return false;
      } else if (he_time === 'morning' && (he_hm < 600 || he_hm >= 1200)) return false;
      else if (he_time === 'afternoon' && (he_hm < 1200 || he_hm >= 1800)) return false;
      else if (he_time === 'evening' && he_hm >= 600 && he_hm < 1800) return false;
    }
    return true;
  });
}
function he_trainRows(he_list, he_day) {
  if (!he_list.length) return '<p class="he_resultMsg">没有找到符合条件的车次，请调整出发地、到达地或日期后重试。</p>';
  return `<div class="he_tableScroll"><table class="he_ticketTable he_officialTable"><thead><tr><th>车次</th><th>出发站<br>到达站</th><th>出发时间<br>到达时间</th><th>历时</th><th>商务座<br>特等座</th><th>优选<br>一等座</th><th>一等座</th><th>二等座<br>二等包座</th><th>高级<br>软卧</th><th>软卧/动卧<br>一等卧</th><th>硬卧<br>二等卧</th><th>软座</th><th>硬座</th><th>无座</th><th>其他</th><th>备注</th></tr></thead><tbody>
  ${he_list.map(he_train => {
    const he_remaining = Math.max(0, Number(he_train.he_remaining));
    const he_base = Number(he_train.he_price);
    const he_duration = he_train.he_duration || he_calcDuration(he_train.he_departure, he_train.he_arrival);
    const he_g = /^[GDC]/.test(he_train.he_number);
    const he_hasBusiness = /^G/.test(he_train.he_number) && he_base >= 300 && he_remaining > 0;
    return `<tr>
    <td class="he_trainNo">${he_esc(he_train.he_number)}<small>${he_g ? (/^G/.test(he_train.he_number) ? '复兴号' : '动车组') : '普速'}</small></td>
    <td class="he_stationBoth"><b>${he_esc(he_train.he_origin)}</b><i>${he_esc(he_train.he_destination)}</i></td>
    <td class="he_timeBoth"><b>${he_esc(he_train.he_departure)}</b><i>${he_esc(he_train.he_arrival)}</i></td>
    <td class="he_durationCell">${he_minutesText(he_duration)}</td>
    ${he_seatTd(he_base, 3.05, Math.ceil(he_remaining * 0.08), he_hasBusiness && he_g)}
    ${he_seatTd(he_base, 1.82, Math.ceil(he_remaining * 0.2), he_g && he_base >= 400)}
    ${he_seatTd(he_base, 1.62, Math.ceil(he_remaining * 0.45), he_g || he_base >= 300)}
    ${he_seatTd(he_base, 1, he_remaining, true)}
    <td class="he_seatEmpty">—</td>
    <td class="he_seatEmpty">—</td>
    <td class="he_seatEmpty">—</td>
    <td class="he_seatEmpty">—</td>
    <td class="he_seatEmpty">—</td>
    ${he_seatTd(he_base, 1, Math.ceil(he_remaining * 0.5), he_g)}
    <td class="he_seatEmpty">—</td>
    <td class="he_noteCell">${he_remaining > 0 ? `<a class="he_bookBtn" href="/detail.html?${new URLSearchParams({ id: he_train.he_id, date: he_day })}">预订</a>` : '<span class="he_noSeat">暂无余票</span>'}<small>${he_g ? '可候补' : '请以车站公告为准'}</small></td>
  </tr>`;
  }).join('')}</tbody></table></div>`;
}
async function he_list() {
  const he_date = he_params.get('date') || he_today();
  const he_return = he_params.get('return');
  const he_round = he_params.get('round') === '1' || Boolean(he_return);
  const he_days = Array.from({ length: 15 }, (_, he_i) => he_offsetDate(he_date, he_i));
  const he_week = '日一二三四五六';
  he_pageFrame(he_round ? '往返车票查询' : '车票查询', he_round ? '车票 > 往返' : '车票 > 单程', `
    <section class="he_bookingCard he_bookingForm">${he_trainForm(he_params, false)}</section>
    ${he_round && !he_return ? '<p class="he_resultMsg">已选择往返，请在上方补选返程日期后查询。</p>' : `
    <div class="he_dateBar">${he_days.map(he_day => `<a ${he_day === he_date ? 'aria-current="date"' : ''} href="${he_esc(he_resultUrl({ date: he_day, page: '', backPage: '' }))}">${he_day.slice(5).replace('-', '月')}日<small>周${he_week[new Date(he_day + 'T00:00:00').getDay()]}</small><small>可查询</small></a>`).join('')}</div>
    <section class="he_officialFilter"><form id="he_resultFilter">
      <div class="he_filterLine"><label>发车时间</label><select name="time"><option value="">全部</option><option value="00000600">00:00–06:00</option><option value="06001200">06:00–12:00</option><option value="12001800">12:00–18:00</option><option value="18002400">18:00–24:00</option><option value="morning">06:00–11:59</option><option value="afternoon">12:00–17:59</option><option value="evening">18:00–次日 05:59</option></select></div>
      <div class="he_filterLine"><label>车次类型</label><div class="he_chipGroup"><button type="button" class="on" data-filter="type" data-value="">全部</button><button type="button" data-filter="type" data-value="G">G 高铁</button><button type="button" data-filter="type" data-value="D">D 动车</button><button type="button" data-filter="type" data-value="C">C 城际</button></div><input type="hidden" name="type" value=""></div>
      <div class="he_filterLine"><label>车组类型</label><div class="he_chipGroup"><button type="button" class="on" data-filter="group" data-value="">全部</button><button type="button" data-filter="group" data-value="复兴号">复兴号</button><button type="button" data-filter="group" data-value="动车组">动车组</button></div><input type="hidden" name="group" value=""></div>
      <div class="he_filterLine"><label>出发车站</label><select name="depart"><option value="">全部</option></select></div>
      <div class="he_filterLine"><label>到达车站</label><select name="arrive"><option value="">全部</option></select></div>
      <div class="he_filterLine"><label>车次席别</label><div class="he_chipGroup"><button type="button" class="on" data-filter="seat" data-value="">全部</button><button type="button" data-filter="seat" data-value="二等座">二等座</button><button type="button" data-filter="seat" data-value="一等座">一等座</button><button type="button" data-filter="seat" data-value="商务座">商务座</button><button type="button" data-filter="seat" data-value="无座">无座</button></div><input type="hidden" name="seat" value=""></div>
      <div class="he_filterActions"><label class="he_filterCheck"><input type="checkbox" name="available" value="1"> 仅显示有余票</label><label class="he_filterCheck"><input type="checkbox" name="fast" value="1"> 高铁 / 动车</label><button type="submit" class="he_button">筛 选</button><button type="button" class="he_soft" id="he_resetFilter">重 置</button><span class="he_filterTip">筛选条件按当前查询结果实时生效</span></div>
    </form></section>
    <div id="he_results">正在查询车次…</div>`}`);
  he_setupSearch();
  if (he_round && !he_return) return;
  const he_filter = he_el('#he_resultFilter');
  const he_filterNames = ['time', 'type', 'group', 'depart', 'arrive', 'seat'];
  for (const he_name of he_filterNames) he_filter.elements[he_name].value = he_params.get(he_name) || '';
  for (const he_chip of he_all('[data-filter]', he_filter)) he_chip.classList.remove('on');
  for (const he_chip of he_all('[data-filter]', he_filter)) {
    if ((he_params.get(he_chip.dataset.filter) || '') === he_chip.dataset.value) he_chip.classList.add('on');
  }
  he_filter.elements.available.checked = he_params.get('available') === '1';
  he_filter.elements.fast.checked = he_params.get('fast') === '1';
  for (const he_chip of he_all('[data-filter]', he_filter)) {
    he_chip.onclick = () => {
      const he_group = he_chip.dataset.filter;
      he_all('[data-filter="' + he_group + '"]', he_filter).forEach(he_other => he_other.classList.remove('on'));
      he_chip.classList.add('on');
      he_filter.elements[he_group].value = he_chip.dataset.value;
    };
  }
  he_filter.onsubmit = he_event => {
    he_event.preventDefault();
    const he_values = new FormData(he_filter);
    location.href = he_resultUrl({ time: he_values.get('time'), type: he_values.get('type'), group: he_values.get('group'), depart: he_values.get('depart'), arrive: he_values.get('arrive'), seat: he_values.get('seat'), fast: he_values.get('fast'), available: he_values.get('available'), page: '', backPage: '' });
  };
  he_el('#he_resetFilter').onclick = () => { location.href = '/list.html?' + new URLSearchParams({ from: he_params.get('from') || '', to: he_params.get('to') || '', date: he_date, return: he_return || '' }); };
  const he_groups = [[he_date, new URLSearchParams(he_params), he_return ? '去程车次' : '查询结果', 'page']];
  if (he_return) {
    const he_back = new URLSearchParams(he_params);
    he_back.set('from', he_params.get('to') || '');
    he_back.set('to', he_params.get('from') || '');
    he_back.set('date', he_return);
    he_back.set('page', he_params.get('backPage') || '1');
    he_groups.push([he_return, he_back, '返程车次', 'backPage']);
  }
  const he_stationPool = [];
  const he_html = await Promise.all(he_groups.map(async ([he_day, he_q, he_title, he_pageName]) => {
    const he_result = await he_api((he_q.get('q') ? '/trains/search?' : '/trains?') + he_q);
    if (he_pageName === 'page') he_stationPool.push(...he_result.list);
    const he_number = Number(he_q.get('page')) || 1;
    const he_pages = Math.max(1, Math.ceil(he_result.total / 6));
    const he_filtered = he_filterTrains(he_result.list, he_q);
    return `<section class="he_resultCard"><div class="he_heading" style="display:flex;justify-content:space-between;margin-bottom:10px"><h2>${he_title} <small style="font-size:12px;color:#999;font-weight:400">${he_esc(he_day)}</small></h2><p style="font-size:12px;color:#999">本页 ${he_filtered.length} 个车次${he_filtered.length !== he_result.list.length ? '（已筛选）' : ''}</p></div>
      ${he_trainRows(he_filtered, he_day)}
      <div class="he_row he_controls" style="justify-content:center;margin-top:14px">${he_number > 1 ? he_button('上一页', he_resultUrl({ [he_pageName]: he_number - 1 }), true) : ''}<span style="font-size:13px;color:#999">第 ${he_number} / ${he_pages} 页</span>${he_number < he_pages ? he_button('下一页', he_resultUrl({ [he_pageName]: he_number + 1 }), true) : ''}</div></section>`;
  }));
  const he_fromChoices = [...new Set(he_stationPool.map(he_train => he_train.he_origin))];
  const he_toChoices = [...new Set(he_stationPool.map(he_train => he_train.he_destination))];
  for (const [he_name, he_values] of [['depart', he_fromChoices], ['arrive', he_toChoices]]) {
    const he_select = he_filter.elements[he_name];
    if (he_select && he_select.options.length === 1) he_select.innerHTML += he_values.map(he_value => `<option value="${he_esc(he_value)}">${he_esc(he_value)}</option>`).join('');
    if (he_select) he_select.value = he_params.get(he_name) || '';
  }
  he_el('#he_results').innerHTML = he_html.join('');
}

/* ======================= 车票预订 ======================= */
async function he_detail() {
  const he_id = he_params.get('id');
  if (!/^\d+$/.test(he_id || '')) throw Error('请先选择一个车次');
  const he_day = he_params.get('date') || he_today();
  const he_train = await he_api('/trains/' + he_id + '?' + new URLSearchParams({ date: he_day }));
  const he_second = Number(he_train.he_price), he_first = he_second * 1.62, he_premium = he_second * 1.82, he_business = he_second * 3.05;
  const he_duration = he_train.he_duration || he_calcDuration(he_train.he_departure, he_train.he_arrival);
  const he_seats = [
    ['二等座', he_second, he_train.he_remaining],
    ['一等座', he_first, Math.ceil(Number(he_train.he_remaining) * 0.45)],
    ['优选一等座', he_premium, Math.ceil(Number(he_train.he_remaining) * 0.2)],
    ['商务座', he_business, Math.ceil(Number(he_train.he_remaining) * 0.08)],
    ['无座', he_second, Math.ceil(Number(he_train.he_remaining) * 0.5)]
  ];
  he_pageFrame('填写订单', '车票 > 预订', `
    <div class="he_steps"><span class="on">1 选择车次</span><span class="on">2 填写订单</span><span>3 完成支付</span></div>
    <section class="he_cardBlock">
      <div class="he_bookRoute">
        <div><div class="he_bigTime">${he_esc(he_train.he_departure)}</div><div class="he_bigStation">${he_esc(he_train.he_origin)}</div></div>
        <div class="he_routeMid">${he_esc(he_train.he_number)}<b>${he_minutesText(he_duration)}</b>${he_esc(he_day)}</div>
        <div><div class="he_bigTime">${he_esc(he_train.he_arrival)}</div><div class="he_bigStation">${he_esc(he_train.he_destination)}</div></div>
      </div>
      <form id="he_book" class="he_stack" style="margin-top:16px">
        <h2 style="font-size:15px;border-left:3px solid #3b99fc;padding-left:9px;margin:0 0 10px">选择席别</h2>
        <div class="he_seatGrid he_seatGrid5">
          ${he_seats.map(([he_name, he_price, he_stock], he_i) => `<label class="he_seatBox ${he_stock > 0 ? '' : 'is-sold'}"><input type="radio" name="seat" value="${he_name}" data-price="${Math.round(he_price)}" ${he_i === 0 ? 'checked' : ''} ${he_stock > 0 ? '' : 'disabled'}><strong>${he_name}</strong><div class="he_price">${he_money(he_price)}</div><small>${he_stock > 0 ? '余票 ' + he_stock + ' 张' : '无票'}</small></label>`).join('')}
        </div>
        <h2 style="font-size:15px;border-left:3px solid #3b99fc;padding-left:9px;margin:16px 0 10px">乘车人信息</h2>
        <div class="he_fields"><label>姓名<input name="name" required maxlength="30" placeholder="请填写乘车人姓名"></label><label>证件号码<input name="cert" required maxlength="30" placeholder="居民身份证号"></label><label>手机号<input name="phone" required maxlength="20" placeholder="接收通知的手机号"></label></div>
        <div class="he_fields" style="margin-top:10px"><label>票种<select name="ticketType"><option>成人票</option><option>学生票</option><option>儿童票</option></select></label><label>优惠<select name="discount"><option>不使用优惠</option><option>12306 积分</option></select></label><label>备选席别<select name="alternate"><option>不接受候补</option><option>接受二等座候补</option><option>接受一等座候补</option></select></label></div>
        <div class="he_insurance"><label><input type="checkbox" name="insurance" value="1"> 购买铁路乘意险（¥3/人）</label><p>保障乘车期间意外伤害，出票后生效，可在订单中查看电子保单。</p></div>
        <div class="he_orderSummary"><span>应付金额</span><strong id="he_summaryPrice">${he_money(he_second)}</strong><small>含票价，保险另计</small></div>
        <div class="he_meta" style="margin-top:10px"><label><input type="checkbox" required> 我已阅读并同意《铁路旅客运输规程》</label></div>
        ${he_feedback}
        <div class="he_row"><button class="he_button" type="submit" ${he_train.he_remaining <= 0 || he_day < he_today() ? 'disabled' : ''} style="min-width:180px">提交订单</button>${he_button('返回查询', '/list.html', true)}<span class="he_inlineNote">提交后生成演示订单，无需实际支付。</span></div>
      </form>
    </section>
    <section class="he_cardBlock"><h2>列车经停站</h2><ol class="he_timeline">${he_train.he_stops.split('、').map(he_stop => `<li>${he_esc(he_stop)}</li>`).join('')}</ol><p style="font-size:12px;color:#999;margin-top:6px">以上经停信息为课程演示数据，实际以车站公告为准。</p></section>`);
  he_all('[name=seat]').forEach(he_radio => { he_radio.onchange = () => { he_el('#he_summaryPrice').textContent = he_money(Number(he_radio.dataset.price)); }; });
  he_form('#he_book', async () => {
    try {
      await he_api('/orders', 'POST', { train: Number(he_id), date: he_day });
      he_dialog('预订成功', ['订单已生成，可在“我的订单”中查看。', '本次为课程演示，不产生实际支付。'], () => { location.href = '/orders.html'; });
    } catch (he_error) { if (!he_loginRequired(he_error)) throw he_error; }
  });
}

/* ======================= 用户侧边栏 ======================= */
function he_sideNav(he_active) {
  const he_items = [['/profile.html', '我的12306', 'home'], ['/account.html?tab=info', '个人信息', 'info'], ['/account.html?tab=passengers', '乘车人管理', 'passengers'], ['/account.html?tab=address', '地址管理', 'address'], ['/account.html?tab=security', '账户安全', 'security'], ['/orders.html', '火车票订单', 'orders'], ['/waitlist.html', '候补订单', 'waitlist'], ['/invoice.html', '电子发票', 'invoice'], ['/my-tickets.html', '本人车票', 'tickets'], ['/member.html', '会员中心', 'member']];
  return `<aside class="he_sideNav"><h3>我的12306</h3><h4>账户中心</h4>${he_items.slice(0, 5).map(([he_href, he_text, he_key]) => `<a href="${he_href}" ${he_active === he_key ? 'aria-current="page"' : ''}>${he_text}</a>`).join('')}<h4>我的业务</h4>${he_items.slice(5).map(([he_href, he_text, he_key]) => `<a href="${he_href}" ${he_active === he_key ? 'aria-current="page"' : ''}>${he_text}</a>`).join('')}<div class="he_sideTip">客服电话 12306<br>服务时间 06:00–23:00</div></aside>`;
}

/* ======================= 订单中心 ======================= */
async function he_orders() {
  const he_user = await he_api('/me');
  const he_list = await he_api('/orders');
  const he_type = he_params.get('type');
  const he_rawTab = he_params.get('tab');
  const he_tab = ['all', 'active', 'history'].includes(he_rawTab) ? he_rawTab : (he_type === '2' ? 'active' : 'all');
  he_pageFrame('火车票订单', '订单 > 火车票订单', `<div class="he_userLayout">${he_sideNav('orders')}<div>
    <div class="he_queryTabs" style="border-bottom:1px solid #e6e6e6"><a href="/orders.html?tab=all" ${he_tab === 'all' ? 'aria-current="page"' : ''}>全部订单</a><a href="/orders.html?tab=active" ${he_tab === 'active' ? 'aria-current="page"' : ''}>未出行订单</a><a href="/orders.html?tab=history" ${he_tab === 'history' ? 'aria-current="page"' : ''}>历史订单</a><a href="/waitlist.html">候补订单</a><a href="/invoice.html">电子发票</a><a href="/my-tickets.html">本人车票</a></div>
    <section class="he_queryForm" style="padding:14px 18px"><form id="he_orderSearch" class="he_fields"><label>乘车日期从<input type="date" name="start"></label><label>至<input type="date" name="end"></label><label>订单号 / 车次 / 站名<input name="keyword" maxlength="60" placeholder="例如 G1"></label><button class="he_button" type="submit">查询订单</button><button type="button" class="he_soft" id="he_resetOrder">重置</button></form></section>
    ${he_feedback}<div id="he_orderRows" style="margin-top:12px"></div>
  </div></div>`);
  let he_criteria = {};
  const he_renderOrders = () => {
    const he_keyword = (he_criteria.keyword || '').trim().toLowerCase();
    const he_matches = he_list.filter(he_order =>
      (he_tab === 'all' || (he_tab === 'active' && Boolean(he_order.he_active)) || (he_tab === 'history' && !he_order.he_active)) &&
      (!he_criteria.start || he_order.he_date >= he_criteria.start) &&
      (!he_criteria.end || he_order.he_date <= he_criteria.end) &&
      (!he_keyword || String(he_order.he_id).includes(he_keyword) || he_order.he_snapshot.toLowerCase().includes(he_keyword))
    );
    he_el('#he_orderRows').innerHTML = he_matches.length ? `<table class="he_ticketTable"><thead><tr><th>订单号</th><th>车次 / 行程</th><th>乘车日期</th><th>金额</th><th>状态</th><th>操作</th></tr></thead><tbody>
      ${he_matches.map(he_order => `<tr><td>${he_order.he_id}</td><td style="text-align:left;color:#333">${he_esc(he_order.he_snapshot)}</td><td>${he_esc(he_order.he_date)}</td><td class="he_seatPrice">${he_money(he_order.he_price)}</td><td>${he_order.he_active ? '<span style="color:#3b99fc">已支付</span>' : '<span style="color:#999">已退票</span>'}</td>
      <td>${he_order.he_active ? `<button type="button" class="he_soft" data-refund="${he_order.he_id}" style="padding:3px 10px">退票</button> <button type="button" class="he_soft" data-change="${he_order.he_id}" style="padding:3px 10px">改签</button>` : '—'}</td></tr>`).join('')}</tbody></table>` : '<p class="he_resultMsg">没有符合条件的订单。</p>';
    he_all('[data-refund]').forEach(he_control => { he_control.onclick = async () => {
      if (!confirm('确定办理退票？退票后席位将恢复。')) return;
      he_status(); he_control.disabled = true;
      try {
        await he_api('/orders/' + he_control.dataset.refund, 'DELETE');
        he_toast('退票成功，票款将原路退回（演示）');
        location.reload();
      } catch (he_error) { he_control.disabled = false; if (!he_loginRequired(he_error)) he_status(he_error.message); }
    }; });
    he_all('[data-change]').forEach(he_control => { he_control.onclick = () => he_dialog('改签说明', ['改签需选择新的车次与日期。', '课程演示版暂未开放在线改签，请先退票后重新预订。']); });
  };
  he_form('#he_orderSearch', he_values => {
    if (he_values.start && he_values.end && he_values.start > he_values.end) throw Error('结束日期不能早于开始日期');
    he_criteria = he_values; he_renderOrders();
  });
  he_el('#he_resetOrder').onclick = () => { he_criteria = {}; he_el('#he_orderSearch').reset(); he_status(); he_renderOrders(); };
  he_renderOrders();
  he_el('#he_status').textContent = '';
  he_el('#he_status').dataset.user = he_user.he_username;
}

/* ======================= 我的12306 ======================= */
async function he_profile() {
  const he_user = await he_api('/me');
  const he_orders = await he_api('/orders').catch(() => []);
  const he_active = he_orders.filter(he_order => he_order.he_active).length;
  const he_points = 1000 + [...he_user.he_username].reduce((he_sum, he_char) => he_sum + he_char.charCodeAt(0), 0) % 8000;
  he_save('name', he_user.he_name);
  he_pageFrame('我的12306', '我的12306', `<div class="he_userLayout">${he_sideNav('home')}<div class="he_stack">
    <div><div class="he_userCard"><div class="he_avatar">${he_esc((he_user.he_name || he_user.he_username).slice(0, 1))}</div><div class="he_userCardInfo"><strong>${he_esc(he_user.he_name || he_user.he_username)}<span class="he_level">普通会员</span></strong><span>账号：${he_esc(he_user.he_username)}　|　注册用户</span></div></div>
    <div class="he_stats"><div class="he_stat"><strong>${he_active}</strong><span>未出行订单</span></div><div class="he_stat"><strong>${he_orders.length}</strong><span>全部订单</span></div><div class="he_stat"><strong>${he_points}</strong><span>铁路积分</span></div><div class="he_stat"><strong>0</strong><span>候补订单</span></div></div></div>
    <section class="he_cardBlock"><h2>常用功能</h2><div class="he_quickGrid">
      <a href="/list.html"><i>车</i>车票预订</a><a href="/orders.html"><i>订</i>我的订单</a><a href="/account.html?tab=passengers"><i>客</i>乘车人</a><a href="/invoice.html"><i>税</i>电子发票</a><a href="/member.html"><i>分</i>会员积分</a><a href="/service.html"><i>服</i>温馨服务</a></div></section>
    <section class="he_cardBlock"><h2>账户资料</h2><form class="he_form" id="he_profile" style="max-width:none"><div class="he_fields"><label>账号<input disabled value="${he_esc(he_user.he_username)}"></label><label>昵称<input name="name" required maxlength="50" value="${he_esc(he_user.he_name)}"></label></div>${he_feedback}<div class="he_row"><button class="he_button" type="submit">保存资料</button><button class="he_soft" id="he_logout" type="button">退出登录</button></div></form></section>
  </div></div>`);
  he_form('#he_profile', async he_data => { await he_api('/me', 'PATCH', he_data); he_save('name', he_data.name); he_status('资料已保存'); });
  he_el('#he_logout').onclick = async () => {
    try { await he_api('/auth/logout', 'POST'); } catch (he_error) { if (he_error.status !== 401) return he_status(he_error.message); }
    he_save('user', ''); he_save('name', ''); location.href = '/index.html';
  };
}

/* ======================= 账户子页 ======================= */
async function he_account() {
  const he_user = await he_api('/me');
  const he_tab = he_params.get('tab') || 'info';
  const he_titles = { info: '个人信息', passengers: '乘车人管理', address: '地址管理', security: '账户安全' };
  const he_infoForm = `<form class="he_form" id="he_profile" style="max-width:none;max-width:620px"><div class="he_fields"><label>账号<input disabled value="${he_esc(he_user.he_username)}"></label><label>昵称<input name="name" required maxlength="50" value="${he_esc(he_user.he_name)}"></label></div>${he_feedback}<div class="he_row"><button class="he_button" type="submit">保存资料</button></div></form>`;
  const he_passengers = he_saved('passengers', []);
  const he_addresses = he_saved('addresses', []);
  const he_passengerPage = `<div class="he_stack"><p class="he_note">乘车人信息仅保存在当前浏览器，用于课程演示。</p><form id="he_addPassenger" class="he_fields"><label>姓名<input name="name" required maxlength="20"></label><label>证件号码<input name="cert" required maxlength="30"></label><label>手机号<input name="phone" maxlength="20"></label><button class="he_button" type="submit">添加乘车人</button></form>
    ${he_passengers.length ? `<table class="he_ticketTable"><thead><tr><th>姓名</th><th>证件号码</th><th>手机号</th><th>操作</th></tr></thead><tbody>${he_passengers.map((he_p, he_i) => `<tr><td>${he_esc(he_p.name)}</td><td>${he_esc(he_p.cert)}</td><td>${he_esc(he_p.phone || '—')}</td><td><button type="button" class="he_soft" data-passenger="${he_i}">删除</button></td></tr>`).join('')}</tbody></table>` : '<p class="he_resultMsg">暂未添加乘车人。</p>'}</div>`;
  const he_addressPage = `<div class="he_stack"><p class="he_note">地址信息仅保存在当前浏览器，用于课程演示。</p><form id="he_addAddress" class="he_fields"><label>收件人<input name="name" required maxlength="20"></label><label>手机号<input name="phone" required maxlength="20"></label><label>详细地址<input name="address" required maxlength="120"></label><button class="he_button" type="submit">保存地址</button></form>
    ${he_addresses.length ? `<table class="he_ticketTable"><thead><tr><th>收件人</th><th>手机号</th><th>地址</th><th>操作</th></tr></thead><tbody>${he_addresses.map((he_a, he_i) => `<tr><td>${he_esc(he_a.name)}</td><td>${he_esc(he_a.phone)}</td><td style="text-align:left">${he_esc(he_a.address)}</td><td><button type="button" class="he_soft" data-address="${he_i}">删除</button></td></tr>`).join('')}</tbody></table>` : '<p class="he_resultMsg">暂未保存地址。</p>'}</div>`;
  const he_securityPage = `<div class="he_stack"><table class="he_kvTable"><tr><td>登录账号</td><td>${he_esc(he_user.he_username)}</td></tr><tr><td>登录密码</td><td>已设置　<a href="javascript:;" id="he_changePwd" style="color:#3b99fc">修改密码</a></td></tr><tr><td>绑定手机</td><td>已绑定（演示）</td></tr><tr><td>实名认证</td><td>已通过（演示）</td></tr><tr><td>最近登录</td><td>${he_today()}　当前浏览器</td></tr></table><p class="he_note">课程演示账号的密码由后端统一校验，修改密码功能未开放。</p></div>`;
  he_pageFrame(he_titles[he_tab] || '个人信息', '我的12306 > ' + (he_titles[he_tab] || '个人信息'), `<div class="he_userLayout">${he_sideNav(he_tab)}<section class="he_cardBlock">${he_tab === 'passengers' ? he_passengerPage : he_tab === 'address' ? he_addressPage : he_tab === 'security' ? he_securityPage : he_infoForm}</section></div>`);
  if (he_tab === 'info') {
    he_form('#he_profile', async he_data => { await he_api('/me', 'PATCH', he_data); he_save('name', he_data.name); he_status('资料已保存'); });
  }
  if (he_tab === 'passengers') {
    he_form('#he_addPassenger', he_data => { he_save('passengers', [...he_passengers, he_data]); he_toast('已添加乘车人'); location.reload(); });
    he_all('[data-passenger]').forEach(he_buttonEl => { he_buttonEl.onclick = () => { he_save('passengers', he_passengers.filter((_, he_i) => he_i !== Number(he_buttonEl.dataset.passenger))); location.reload(); }; });
  }
  if (he_tab === 'address') {
    he_form('#he_addAddress', he_data => { he_save('addresses', [...he_addresses, he_data]); he_toast('地址已保存'); location.reload(); });
    he_all('[data-address]').forEach(he_buttonEl => { he_buttonEl.onclick = () => { he_save('addresses', he_addresses.filter((_, he_i) => he_i !== Number(he_buttonEl.dataset.address))); location.reload(); }; });
  }
  if (he_tab === 'security') {
    const he_pwd = he_el('#he_changePwd');
    if (he_pwd) he_pwd.onclick = () => he_dialog('修改密码', ['课程演示版暂未开放自助修改密码。', '如需重置，请联系课程管理员。']);
  }
}

/* ======================= 常用查询 ======================= */
const he_queryTabs = [
  ['timetable', '时刻表'], ['price', '公布票价'], ['checkin', '检票口'], ['sale', '起售时间'], ['status', '列车状态'], ['agency', '代售点'], ['phone', '客服电话'], ['weather', '天气'], ['ontime', '正晚点'], ['jiaotong', '交通查询']
];
const he_queryFields = {
  timetable: [['q', '车次号', 'G1'], ['date', '查询日期', 'date']],
  price: [['from', '出发地', '北京南'], ['to', '到达地', '上海虹桥'], ['date', '查询日期', 'date']],
  checkin: [['station', '车站', '北京南'], ['q', '车次号', 'G1'], ['date', '乘车日期', 'date']],
  sale: [['station', '车站', '北京南'], ['date', '起售日期', 'date']],
  status: [['q', '车次号', 'G1'], ['date', '乘车日期', 'date']],
  agency: [['city', '城市', '北京']],
  phone: [['station', '车站', '北京南']],
  weather: [['city', '城市', '大连']],
  ontime: [['station', '车站', '北京南'], ['q', '车次号', 'G1']],
  jiaotong: [['station', '车站', '北京南']]
};
function he_queryFormHTML(he_type) {
  const he_fields = he_queryFields[he_type];
  return `<form id="he_queryForm" class="he_fields">${he_fields.map(([he_name, he_label, he_default]) => `<label>${he_label}<input name="${he_name}" ${he_default === 'date' ? `type="date" value="${he_today()}"` : `value="${he_default}"`} required></label>`).join('')}<button class="he_button" type="submit">查 询</button></form>`;
}
function he_queryResultBox(he_type) {
  const he_box = he_el('#he_queryResult');
  if (he_box) he_box.innerHTML = `<p class="he_resultMsg">请填写查询条件后点击查询。</p>`;
}
async function he_runQuery(he_type, he_data) {
  const he_box = he_el('#he_queryResult');
  he_box.innerHTML = '<p class="he_resultMsg">正在查询…</p>';
  const he_date = he_data.date || he_today();
  if (he_type === 'timetable') {
    const he_result = await he_api('/trains/search?' + new URLSearchParams({ q: he_data.q, date: he_date }));
    he_box.innerHTML = he_result.list.length ? he_result.list.map(he_train => `<section class="he_resultCard"><h2 style="font-size:16px;border-left:3px solid #3b99fc;padding-left:9px">${he_esc(he_train.he_number)}　${he_esc(he_train.he_origin)} → ${he_esc(he_train.he_destination)}</h2><table class="he_kvTable"><tr><td>发车时间</td><td>${he_train.he_departure}　${he_train.he_origin}</td></tr><tr><td>到达时间</td><td>${he_train.he_arrival}　${he_train.he_destination}</td></tr><tr><td>全程历时</td><td>${he_minutesText(he_train.he_duration)}</td></tr><tr><td>经停站</td><td>${he_train.he_stops.split('、').map(he_stop => `<span class="he_seatTag">${he_esc(he_stop)}</span>`).join('')}</td></tr><tr><td>二等座票价</td><td class="he_price">${he_money(he_train.he_price)}</td></tr></table></section>`).join('') : '<p class="he_resultMsg">未查询到该车次的时刻信息。</p>';
  } else if (he_type === 'price') {
    const he_result = await he_api('/trains?' + new URLSearchParams({ from: he_data.from, to: he_data.to, date: he_date }));
    he_box.innerHTML = he_result.list.length ? he_trainRows(he_result.list, he_date) : '<p class="he_resultMsg">未查询到该线路的公布票价。</p>';
  } else if (he_type === 'checkin') {
    const he_gate = 1 + (he_data.q.length + he_data.station.length + Number(he_date.slice(-2))) % 20;
    he_box.innerHTML = `<section class="he_resultCard"><h2>检票口查询结果</h2><table class="he_kvTable"><tr><td>车站</td><td>${he_esc(he_data.station)}</td></tr><tr><td>车次</td><td>${he_esc(he_data.q.toUpperCase())}</td></tr><tr><td>乘车日期</td><td>${he_esc(he_date)}</td></tr><tr><td>检票口</td><td><b class="he_price">${he_gate}A / ${he_gate}B</b></td></tr><tr><td>检票时间</td><td>开车前 15 分钟停止检票</td></tr></table><p class="he_note">检票口为课程演示数据，请以车站大屏为准。</p></section>`;
  } else if (he_type === 'sale') {
    const he_times = ['08:00', '10:00', '12:30', '15:00', '16:30'];
    he_box.innerHTML = `<section class="he_resultCard"><h2>起售时间查询结果</h2><table class="he_kvTable"><tr><td>车站</td><td>${he_esc(he_data.station)}</td></tr><tr><td>起售日期</td><td>${he_esc(he_date)}</td></tr><tr><td>起售时间</td><td><span class="he_seatTag">${he_times[he_data.station.length % he_times.length]}</span></td></tr></table><p class="he-note">不同车站起售时间不同，本结果为课程演示。</p></section>`;
  } else if (he_type === 'status') {
    const he_result = await he_api('/trains/search?' + new URLSearchParams({ q: he_data.q, date: he_date }));
    he_box.innerHTML = he_result.list.length ? he_result.list.map(he_train => `<section class="he_resultCard"><h2>${he_esc(he_train.he_number)} 列车状态</h2><table class="he_kvTable"><tr><td>运行区间</td><td>${he_esc(he_train.he_origin)} → ${he_esc(he_train.he_destination)}</td></tr><tr><td>计划发车</td><td>${he_train.he_departure}</td></tr><tr><td>当前状态</td><td><span style="color:#3b99fc">正点运行</span></td></tr><tr><td>最近更新</td><td>${he_today()} · 课程演示</td></tr></table></section>`).join('') : '<p class="he-resultMsg">未查询到该车次。</p>';
  } else if (he_type === 'agency') {
    const he_rows = ['火车站售票厅', '城市便民代售点', '旅行社代售点'].map((he_name, he_i) => `<tr><td>${he_esc(he_data.city)}${he_name}</td><td>${he_esc(he_data.city)}市演示路 ${18 + he_i * 26} 号</td><td>08:30–18:00</td><td>可售全国各站车票</td></tr>`).join('');
    he_box.innerHTML = `<table class="he_ticketTable"><thead><tr><th>代售点</th><th>地址</th><th>营业时间</th><th>服务范围</th></tr></thead><tbody>${he_rows}</tbody></table>`;
  } else if (he_type === 'phone') {
    he_box.innerHTML = `<table class="he_kvTable"><tr><td>车站</td><td>${he_esc(he_data.station)}</td></tr><tr><td>客服电话</td><td>12306（24 小时）</td></tr><tr><td>车站服务台</td><td>${he_data.station.length % 2 ? '0411-12306' : '010-12306'}（演示）</td></tr><tr><td>遗失物品</td><td>12306 转 2</td></tr></table>`;
  } else if (he_type === 'weather') {
    he_box.innerHTML = `<section class="he_resultCard"><h2>${he_esc(he_data.city)} 天气</h2><div class="he_bigResult">晴转多云　<b>${8 + he_data.city.length}℃</b>～<b>${18 + he_data.city.length}℃</b></div><p style="color:#999;font-size:12px">微风 2 级 · 数据为课程演示，出行前请查看官方天气。</p></section>`;
  } else if (he_type === 'ontime') {
    const he_late = (he_data.q.length + he_data.station.length) % 3 === 0 ? 5 : 0;
    he_box.innerHTML = `<section class="he_resultCard"><h2>正晚点查询结果</h2><table class="he_kvTable"><tr><td>车站</td><td>${he_esc(he_data.station)}</td></tr><tr><td>车次</td><td>${he_esc(he_data.q.toUpperCase())}</td></tr><tr><td>预计到达</td><td>${he_late ? '晚点 ' + he_late + ' 分钟' : '正点到达'}</td></tr></table></section>`;
  } else if (he_type === 'jiaotong') {
    he_box.innerHTML = `<section class="he_resultCard"><h2>${he_esc(he_data.station)} 交通接驳</h2><table class="he_kvTable"><tr><td>地铁</td><td>地铁 2 号线 / 城市轨道专线（演示）</td></tr><tr><td>公交</td><td>${he_data.station}公交枢纽 1、3、5 路</td></tr><tr><td>出租车</td><td>出站口出租车蓄车区</td></tr><tr><td>网约车</td><td>P2 停车场网约车上客点</td></tr></table></section>`;
  }
}
async function he_query() {
  const he_type = he_queryTabs.some(([he_key]) => he_key === he_params.get('type')) ? he_params.get('type') : 'timetable';
  const he_title = he_queryTabs.find(([he_key]) => he_key === he_type)[1];
  he_pageFrame(he_title, '常用查询 > ' + he_title, `<nav class="he_queryTabs">${he_queryTabs.map(([he_key, he_text]) => `<a href="/query.html?type=${he_key}" ${he_key === he_type ? 'aria-current="page"' : ''}>${he_text}</a>`).join('')}</nav>
    <section class="he_queryForm"><p class="he-note" style="margin-bottom:14px">按车次、车站或城市查询铁路出行信息，结果均为课程演示数据。</p>${he_queryFormHTML(he_type)}</section><div id="he_queryResult"></div>`);
  he_queryResultBox(he_type);
  he_form('#he_queryForm', he_data => he_runQuery(he_type, he_data));
}

/* ======================= 出行服务 ======================= */
const he_serviceMeta = {
  special: ['重点旅客预约', '为老、幼、病、残、孕等重点旅客提供预约服务。', [['name', '旅客姓名', ''], ['cert', '证件号码', ''], ['station', '服务车站', '北京南'], ['date', '乘车日期', 'date'], ['need', '服务需求', '轮椅、引导等']]],
  lost: ['遗失物品查找', '登记遗失物品信息，车站工作人员将协助查找。', [['station', '遗失车站', '北京南'], ['item', '物品名称', ''], ['date', '遗失日期', 'date'], ['phone', '联系电话', '']]],
  pickup: ['接送站服务', '为有需要的旅客办理接送站凭证。', [['station', '车站', '北京南'], ['q', '车次号', 'G1'], ['date', '乘车日期', 'date'], ['type', '服务类型', '接站']]],
  car: ['约车服务', '出站即可预约出租车或网约车。', [['station', '车站', '北京南'], ['dest', '目的地', ''], ['time', '用车时间', '']]],
  luggage: ['便民托运', '大件行李可办理站到站或门到门托运。', [['station', '出发车站', '北京南'], ['dest', '到达城市', '上海'], ['count', '件数', '1']]],
  ski: ['雪具快运', '滑雪装备随车托运，轻松出行。', [['station', '出发车站', '北京南'], ['dest', '雪场城市', '张家口'], ['date', '出发日期', 'date']]],
  feedback: ['用户反馈', '对网站服务提出意见或建议。', [['type', '反馈类型', '服务建议'], ['content', '反馈内容', ''], ['phone', '联系方式', '']]]
};
async function he_service() {
  const he_type = he_params.get('type') || '';
  if (!he_type) {
    he_pageFrame('温馨服务', '服务 > 温馨服务', `<div class="he_serviceGrid">${[
      ['special', '重点旅客预约', '重点旅客出行协助'], ['lost', '遗失物品查找', '登记与查找遗失物品'], ['pickup', '接送站服务', '办理接送站凭证'], ['car', '约车服务', '出站约车更便捷'],
      ['luggage', '便民托运', '大件行李托运'], ['station', '车站引导', '车站布局与换乘'], ['scenery', '站车风采', '车站与列车影像'], ['feedback', '用户反馈', '提交意见与建议'], ['/info.html?type=tourism', '铁路旅游', '乘火车看风景'], ['/info.html?type=ski', '雪具快运', '滑雪装备托运'], ['/query.html?type=phone', '客服电话', '查询车站服务电话']
    ].map(([he_key, he_title, he_desc]) => `<a class="he_serviceCard" href="${he_key.startsWith('/') ? he_key : '/service.html?type=' + he_key}"><i>${he_title.slice(0, 1)}</i><strong>${he_title}</strong><small>${he_desc}</small></a>`).join('')}</div>`);
    return;
  }
  if (he_type === 'station') {
    const he_stations = await he_api('/stations').catch(() => []);
    he_pageFrame('车站引导', '服务 > 车站引导', `<div class="he_userLayout"><aside class="he_infoSide"><h3>车站服务</h3><a aria-current="page" href="/service.html?type=station">车站引导</a><a href="/service.html?type=scenery">站车风采</a><a href="/service.html?type=special">重点旅客</a><a href="/service.html?type=lost">遗失物品</a><a href="/service.html?type=pickup">接送站</a></aside>
      <div class="he_article"><h2>车站换乘与引导</h2><p>车站设有进站安检、候车厅、检票口、便民服务台等区域。进站后请根据车票信息前往对应候车区，开车前 15 分钟停止检票。</p><h2>主要车站</h2><ul>${he_stations.slice(0, 8).map(he_s => `<li><strong>${he_esc(he_s.he_name)}</strong>　${he_esc(he_s.he_city)}　提供自助售票、重点旅客服务、遗失物品登记。</li>`).join('')}</ul><p class="he-note">车站引导内容为课程演示，实际以车站标识为准。</p></div></div>`);
    return;
  }
  if (he_type === 'scenery') {
    const he_photos = [['train-cr400bf.jpg', '复兴号动车组在线路上运行'], ['train-yangzhou.jpg', 'CR300BF 型动车组停靠站台'], ['station-fengtai-platform.jpg', '北京丰台站高铁站台'], ['station-fengtai-hall-clean.jpg', '北京丰台站候车大厅']];
    he_pageFrame('站车风采', '服务 > 站车风采', `<div class="he_userLayout"><aside class="he_infoSide"><h3>车站服务</h3><a href="/service.html?type=station">车站引导</a><a aria-current="page" href="/service.html?type=scenery">站车风采</a><a href="/service.html?type=special">重点旅客</a><a href="/service.html?type=lost">遗失物品</a><a href="/service.html?type=pickup">接送站</a></aside>
      <section class="he_scenery"><h2>站车风采</h2><p class="he-note">记录车站建筑、服务设施与动车组列车的日常影像，展示中国铁路出行场景。</p><div class="he_sceneryGrid">${he_photos.map(([he_img, he_name]) => `<figure><img src="images/scenery/${he_img}" alt="${he_name}" loading="lazy"><figcaption>${he_name}</figcaption></figure>`).join('')}</div></section></div>`);
    return;
  }
  if (he_type === 'car' && false) return;
  const he_meta = he_serviceMeta[he_type] || he_serviceMeta.special;
  const [he_title, he_intro, he_fields] = he_meta;
  he_pageFrame(he_title, '服务 > ' + he_title, `<div class="he_userLayout"><aside class="he_infoSide"><h3>温馨服务</h3>${Object.entries(he_serviceMeta).map(([he_key, [he_name]]) => `<a href="/service.html?type=${he_key}" ${he_key === he_type ? 'aria-current="page"' : ''}>${he_name}</a>`).join('')}<a href="/service.html?type=station" ${he_type === 'station' ? 'aria-current="page"' : ''}>车站引导</a><a href="/service.html?type=scenery" ${he_type === 'scenery' ? 'aria-current="page"' : ''}>站车风采</a></aside>
    <section class="he_queryForm"><p class="he-note" style="margin-bottom:14px">${he_intro}</p><form id="he_serviceForm" class="he_fields">${he_fields.map(([he_name, he_label, he_default]) => `<label>${he_label}<input name="${he_name}" ${he_default === 'date' ? `type="date" value="${he_today()}"` : `value="${he_default}"`} ${['content', 'need'].includes(he_name) ? '' : 'required'}></label>`).join('')}<button class="he_button" type="submit">提交申请</button></form>${he_feedback}</section></div>`);
  he_form('#he_serviceForm', he_data => {
    he_dialog('提交成功', ['服务编号：' + he_type.toUpperCase() + '-' + Date.now().toString().slice(-6), '工作人员将在 24 小时内与您联系（课程演示）。']);
  });
}

/* ======================= 信息文章 ======================= */
const he_infoData = {
  onlineBooking: ['互联网购票', '购票', [['购票渠道', '可通过中国铁路12306网站或官方手机客户端购买车票。'], ['购票时间', '网站每日 06:00 至 23:00 办理购票、改签、退票等业务。'], ['身份核验', '购票前需完成实名身份核验，乘车人信息应与有效身份证件一致。']]],
  ticketWindow: ['售票窗口购票', '购票', [['适用场景', '可在车站售票窗口或铁路客票代售点购买车票。'], ['所需证件', '请携带乘车人有效身份证件原件。'], ['支付方式', '支持现金、银行卡及移动支付。']]],
  realName: ['实名制车票', '购票', [['实名制范围', '铁路旅客车票实行实名制管理，购票、进站、乘车均需核验身份。'], ['证件要求', '请使用居民身份证、护照等有效身份证件购票。'], ['信息一致', '乘车人姓名与证件号码须与证件原件一致。']]],
  changeRule: ['改签规则', '退改', [['改签时间', '开车前可办理改签，开车后也可改签当日其他列车。'], ['改签次数', '每张车票仅可办理一次改签。'], ['票价差额', '改签后票价高于原票价的需补收差额，低于原票价的退还差额。']]],
  onlineRefund: ['互联网退票', '退改', [['退票渠道', '未换取纸质报销凭证的车票可在网站办理退票。'], ['退票时间', '开车前办理退票，按阶梯标准核收退票费。'], ['退款到账', '退款将按原支付渠道退回。']]],
  enterExit: ['进出站', '乘车', [['进站', '凭购票时使用的有效身份证件进站、安检、候车。'], ['检票', '开车前 15 分钟停止检票，请提前到达检票口。'], ['出站', '到达后按车站标识出站，需报销的可换取报销凭证。']]],
  luggage: ['随身携带品', '乘车', [['免费重量', '成人 20 千克，儿童 10 千克，外交人员 35 千克。'], ['尺寸规定', '每件物品长宽高之和不超过 160 厘米。'], ['禁止物品', '易燃易爆、危险化学品等禁止携带进站上车。']]],
  ticketLost: ['丢失身份证件', '乘车', [['乘车前丢失', '可在车站公安制证口办理临时身份证明。'], ['乘车中丢失', '可向列车工作人员说明并配合核验。'], ['后续处理', '请及时补办身份证件，以免影响后续出行。']]],
  sgc: ['使用居民身份证直接检票乘车', '乘车', [['适用范围', '在具备条件的车站，可直接刷居民身份证进站乘车。'], ['注意事项', '请确保身份证芯片可读，并妥善保管。']]],
  gsgcp: ['广深港跨境列车', '乘车', [['购票证件', '跨境列车需使用有效出入境证件购票。'], ['通关流程', '按车站指引完成出入境通关手续。']]],
  ruleReg: ['铁路旅客运输规程', '规章', [['适用范围', '本规程适用于中国国家铁路集团有限公司管内旅客运输。'], ['旅客义务', '旅客应遵守铁路运输安全管理规定，文明乘车。'], ['承运人责任', '铁路运输企业应按约定将旅客安全运输至目的站。']]],
  ruleHk: ['广深港高速铁路跨境旅客运输组织规则', '规章', [['适用范围', '适用于广深港高速铁路跨境旅客运输。'], ['票务规定', '跨境车票的购买、改签、退票按专门规则办理。']]],
  ruleProhibit: ['铁路旅客禁止、限制携带和托运物品目录', '规章', [['禁止携带', '枪支弹药、爆炸物品、管制器具、易燃易爆物品等。'], ['限制携带', '刀刃长度超过 60 毫米的菜刀、水果刀等禁止随身携带。'], ['托运规定', '部分物品可凭证明办理托运。']]],
  groupStudent: ['学生团体', '团体', [['适用对象', '在校学生团体出行可申请学生团体票。'], ['办理方式', '由学校统一组织，在指定窗口或线上渠道办理。']]],
  groupWorker: ['务工人员团体', '团体', [['适用对象', '务工人员团体可申请团体票。'], ['办理方式', '由用工单位统一组织办理。']]],
  trainIntro: ['动车组介绍', '其他', [['车型', '常见动车组包括 CRH 系列与复兴号系列。'], ['席别', '二等座、一等座、商务座等。'], ['设施', '动车组列车配备电源、行李架、餐车等设施。']]],
  elderly: ['老年乘车优惠', '其他', [['适老化服务', '车站提供人工售票、重点旅客服务等适老化措施。'], ['敬老版', '12306 网站提供敬老版界面，字体更大、操作更简洁。']]],
  insurance: ['铁路保险', '其他', [['铁路旅客意外伤害保险', '旅客可自愿购买铁路乘意险。'], ['保障范围', '在保险期间内因意外伤害导致身故、伤残或医疗费用。']]],
  tourism: ['铁路旅游', '其他', [['旅游专列', '铁路部门开行旅游专列，串联热门景区。'], ['定制服务', '可咨询车站或官方渠道了解行程。']]],
  ski: ['雪具快运', '其他', [['服务范围', '部分车站提供雪具随车托运服务。'], ['办理方式', '请在车站便民托运窗口办理。']]],
  ztCard: ['中铁银通卡', '其他', [['适用线路', '可在支持银通卡的城际线路刷卡乘车。'], ['办理方式', '请前往指定车站窗口办理。']]],
  international: ['国际列车', '其他', [['购票', '国际列车车票需到指定售票窗口购买。'], ['证件', '请携带有效护照及签证。']]]
};
function he_infoSide(he_active) {
  return `<aside class="he_infoSide"><h3>帮助中心</h3><h4>购票</h4><a href="/info.html?type=onlineBooking" ${he_active === 'onlineBooking' ? 'aria-current="page"' : ''}>互联网购票</a><a href="/info.html?type=ticketWindow" ${he_active === 'ticketWindow' ? 'aria-current="page"' : ''}>售票窗口购票</a><a href="/info.html?type=realName" ${he_active === 'realName' ? 'aria-current="page"' : ''}>实名制车票</a><h4>退改</h4><a href="/info.html?type=changeRule" ${he_active === 'changeRule' ? 'aria-current="page"' : ''}>改签规则</a><a href="/info.html?type=onlineRefund" ${he_active === 'onlineRefund' ? 'aria-current="page"' : ''}>互联网退票</a><h4>乘车</h4><a href="/info.html?type=enterExit" ${he_active === 'enterExit' ? 'aria-current="page"' : ''}>进出站</a><a href="/info.html?type=luggage" ${he_active === 'luggage' ? 'aria-current="page"' : ''}>随身携带品</a><a href="/info.html?type=ticketLost" ${he_active === 'ticketLost' ? 'aria-current="page"' : ''}>丢失身份证件</a><h4>规章</h4><a href="/info.html?type=ruleReg" ${he_active === 'ruleReg' ? 'aria-current="page"' : ''}>铁路旅客运输规程</a><a href="/info.html?type=ruleProhibit" ${he_active === 'ruleProhibit' ? 'aria-current="page"' : ''}>禁止携带物品目录</a><h4>其他</h4><a href="/info.html?type=trainIntro" ${he_active === 'trainIntro' ? 'aria-current="page"' : ''}>动车组介绍</a><a href="/info.html?type=elderly" ${he_active === 'elderly' ? 'aria-current="page"' : ''}>老年乘车优惠</a><a href="/info.html?type=insurance" ${he_active === 'insurance' ? 'aria-current="page"' : ''}>铁路保险</a><a href="/info.html?type=tourism" ${he_active === 'tourism' ? 'aria-current="page"' : ''}>铁路旅游</a></aside>`;
}
async function he_info() {
  const he_type = he_params.get('type') || 'onlineBooking';
  if (he_type === 'insurance') {
    he_pageFrame('铁路保险', '帮助 > 其他 > 铁路保险', `<div class="he_infoLayout">${he_infoSide('insurance')}<article class="he_article"><div class="he_insuranceHero"><div><h2>铁路乘意险</h2><p>安心出行，为每一次铁路旅程提供意外伤害保障。</p><button type="button" class="he_button" id="he_buyInsurance">了解并购买</button></div><img src="images/scenery/train-cr400bf.jpg" alt="复兴号动车组"></div><h2>保障方案</h2><table class="he_kvTable"><tr><td>意外身故 / 伤残</td><td>最高 50 万元</td></tr><tr><td>意外医疗费用</td><td>最高 5 万元</td></tr><tr><td>紧急医疗运送</td><td>最高 10 万元</td></tr><tr><td>保险期间</td><td>自进站至出站，覆盖当次列车行程</td></tr><tr><td>保费</td><td><b class="he_price">3 元 / 人</b></td></tr></table><h2>购买须知</h2><p>铁路乘意险由旅客自愿购买，可与车票一并投保。投保时请准确填写乘车人姓名、证件号码及乘车信息，出票后可在订单中查看电子保单。</p><p class="he-note">本页为课程演示页面，保险责任、条款与费率以中国铁路12306官方发布为准。</p></article></div>`);
    he_el('#he_buyInsurance').onclick = () => {
      if (!he_saved('user', '')) { location.href = '/login.html?next=' + encodeURIComponent('/info.html?type=insurance'); return; }
      he_dialog('铁路乘意险', ['保费：3 元 / 人', '保障期间：当次列车进站至出站', '课程演示环境不产生实际投保。']);
    };
    return;
  }
  const he_meta = he_infoData[he_type] || he_infoData.onlineBooking;
  const [he_title, he_category, he_sections] = he_meta;
  he_pageFrame(he_title, '帮助 > ' + he_category + ' > ' + he_title, `<div class="he_infoLayout">${he_infoSide(he_type)}<article class="he_article"><div class="he_articleMeta">${he_category} · 发布部门：铁路12306　|　更新日期：2026-12-07</div>${he_sections.map(([he_head, he_text]) => `<h2>${he_head}</h2><p>${he_text}</p>`).join('')}<p class="he-note">本页内容用于课程演示，具体业务规则以中国铁路12306官方发布为准。</p></article></div>`);
}

/* ======================= 公告 / 帮助 ======================= */
async function he_notice() {
  const he_list = await he_api('/notices');
  const he_id = he_params.get('id');
  if (he_id) {
    const he_notice = he_list.find(he_item => String(he_item.he_id) === he_id);
    if (!he_notice) throw Error('公告不存在');
    he_pageFrame(he_notice.he_title, '帮助 > 最新公告', `<div class="he_infoLayout">${he_infoSide('')}<article class="he_article"><div class="he_articleMeta">发布时间：${he_esc(he_notice.he_date || '')}　|　分类：${he_esc(he_notice.he_category)}</div><h2>${he_esc(he_notice.he_title)}</h2><p>${he_esc(he_notice.he_body)}</p><p class="he-note">公告内容为课程演示数据。</p></article></div>`);
    return;
  }
  const he_category = he_params.get('category') || '';
  const he_rows = he_category ? he_list.filter(he_item => he_item.he_category === he_category) : he_list;
  he_pageFrame('最新公告', '帮助 > 最新公告', `<div class="he_infoLayout">${he_infoSide('')}<section class="he_cardBlock" style="margin:0"><div class="he_queryTabs" style="border-bottom:1px solid #eee"><a ${he_category ? '' : 'aria-current="page"'} href="/notice.html">全部公告</a><a ${he_category === '购票须知' ? 'aria-current="page"' : ''} href="/notice.html?category=购票须知">购票须知</a><a ${he_category === '服务公告' ? 'aria-current="page"' : ''} href="/notice.html?category=服务公告">服务公告</a><a ${he_category === '规章' ? 'aria-current="page"' : ''} href="/notice.html?category=规章">规章</a></div><ul class="he_noticeList" style="margin-top:12px">${he_rows.slice().reverse().map(he_item => `<li><a href="/notice.html?id=${he_item.he_id}">${he_esc(he_item.he_title)}</a><span>${he_esc(he_item.he_date || '')}</span></li>`).join('') || '<li>该分类暂无公告</li>'}</ul></section></div>`);
}
async function he_help() {
  const he_list = await he_api('/notices');
  he_pageFrame('帮助中心', '帮助', `<div class="he_serviceGrid" style="margin-bottom:14px">${[
    ['onlineBooking', '购票', '互联网购票与实名制'], ['changeRule', '退改', '改签与退票规则'], ['enterExit', '乘车', '进出站与检票'], ['luggage', '行李', '携带品与托运'],
    ['ruleReg', '规章', '铁路旅客运输规程'], ['credit', '信用', '失信信息查询'], ['notice', '公告', '最新服务公告'], ['service', '服务', '重点旅客与遗失物品']
  ].map(([he_key, he_title, he_desc]) => `<a class="he_serviceCard" href="${he_key === 'credit' ? '/credit.html' : he_key === 'notice' ? '/notice.html' : he_key === 'service' ? '/service.html' : '/info.html?type=' + he_key}"><i>${he_title.slice(0, 1)}</i><strong>${he_title}</strong><small>${he_desc}</small></a>`).join('')}</div>
    <section class="he_cardBlock"><h2>常见问题</h2>${he_list.map(he_item => `<details class="he_accordion"><summary>${he_esc(he_item.he_title)}</summary><p>${he_esc(he_item.he_body)}</p></details>`).join('')}</section>`);
}
async function he_credit() {
  he_pageFrame('信用信息', '帮助 > 信用信息', `<section class="he_queryForm"><p class="he-note" style="margin-bottom:14px">查询铁路旅客失信被执行人信息。</p><form id="he_creditForm" class="he_fields"><label>姓名<input name="name" placeholder="请输入姓名" required></label><label>证件号码<input name="cert" placeholder="请输入证件号码" required></label><button class="he_button" type="submit">查 询</button></form><div id="he_creditResult"></div></section>`);
  he_form('#he_creditForm', he_data => {
    he_el('#he_creditResult').innerHTML = `<section class="he_resultCard"><h2>查询结果</h2><div class="he_bigResult">${he_esc(he_data.name)}：<b style="font-size:16px;color:#3b99fc">未查询到失信记录</b></div><p style="color:#999;font-size:12px">本结果由课程演示库返回，不作为正式信用证明。</p></section>`;
  });
}

/* ======================= 中转换乘 ======================= */
async function he_allTrains(he_date) {
  const he_rows = [];
  for (let he_p = 1; he_p <= 3; he_p++) {
    const he_result = await he_api('/trains?' + new URLSearchParams({ date: he_date, page: he_p }));
    he_rows.push(...he_result.list);
    if (he_result.list.length < 6) break;
  }
  return [...new Map(he_rows.map(he_train => [he_train.he_id, he_train])).values()];
}
async function he_transfer() {
  const he_date = he_params.get('date') || he_today();
  const he_from = he_params.get('from') || '', he_to = he_params.get('to') || '';
  he_pageFrame('中转换乘', '车票 > 中转换乘', `<section class="he_bookingCard he_bookingForm"><form class="he_fields" id="he_transferForm"><label>出发地<input name="from" value="${he_esc(he_from)}" placeholder="城市、站名" required></label><button type="button" class="he_soft he_swap">⇄</button><label>到达地<input name="to" value="${he_esc(he_to)}" placeholder="城市、站名" required></label><label>出发日期<input type="date" name="date" value="${he_esc(he_date)}" min="${he_today()}" required></label><button class="he_button" type="submit">查询中转方案</button></form></section><div id="he_transferResult">${he_from && he_to ? '正在计算中转方案…' : '<p class="he_resultMsg">输入出发地和到达地，系统将推荐直达与中转换乘方案。</p>'}</div>`);
  const he_swap = he_el('.he_swap'); if (he_swap) he_swap.onclick = () => { const f = he_el('#he_transferForm').elements; [f.from.value, f.to.value] = [f.to.value, f.from.value]; };
  he_form('#he_transferForm', async he_data => {
    const he_url = new URLSearchParams({ from: he_data.from, to: he_data.to, date: he_data.date });
    history.replaceState(null, '', '/transfer.html?' + he_url);
    he_el('#he_transferResult').innerHTML = '<p class="he_resultMsg">正在计算中转方案…</p>';
    const he_direct = await he_api('/trains?' + new URLSearchParams({ from: he_data.from, to: he_data.to, date: he_data.date }));
    const he_all = await he_allTrains(he_data.date);
    const he_plans = [];
    for (const he_a of he_all) {
      const he_aStops = he_a.he_stops.split('、');
      const he_i = he_aStops.findIndex(he_stop => he_stop.includes(he_data.from) || he_data.from.includes(he_stop));
      if (he_i < 0) continue;
      for (const he_hub of he_aStops.slice(he_i + 1)) {
        if (he_hub === he_data.to || he_hub.includes(he_data.to)) continue;
        const he_b = he_all.find(he_train => he_train.he_stops.split('、')[0].includes(he_hub) && he_train.he_stops.split('、').slice(1).some(he_stop => he_stop.includes(he_data.to) || he_data.to.includes(he_stop)));
        if (he_b && he_b.he_departure > he_a.he_arrival) he_plans.push([he_a, he_hub, he_b]);
      }
    }
    const he_unique = [...new Map(he_plans.map(he_plan => [he_plan[0].he_id + '-' + he_plan[2].he_id, he_plan])).values()].slice(0, 4);
    he_el('#he_transferResult').innerHTML = `<section class="he_resultCard"><h2>直达车次</h2>${he_direct.list.length ? he_trainRows(he_direct.list, he_data.date) : '<p class="he_resultMsg">该线路暂无直达车次，可参考下方中转方案。</p>'}</section>
      <section class="he_resultCard"><h2>中转换乘方案</h2>${he_unique.length ? `<table class="he_ticketTable"><thead><tr><th>方案</th><th>第一程</th><th>换乘站</th><th>第二程</th><th>总历时</th><th>操作</th></tr></thead><tbody>${he_unique.map(([he_a, he_hub, he_b], he_index) => `<tr><td>方案 ${he_index + 1}</td><td style="text-align:left"><b style="color:#3b99fc">${he_esc(he_a.he_number)}</b>　${he_a.he_departure} ${he_esc(he_a.he_origin)} → ${he_esc(he_hub)}</td><td>${he_esc(he_hub)}<br><small style="color:#999">同站换乘</small></td><td style="text-align:left"><b style="color:#3b99fc">${he_esc(he_b.he_number)}</b>　${he_b.he_departure} ${he_esc(he_hub)} → ${he_b.he_arrival} ${he_esc(he_b.he_destination)}</td><td>${he_minutesText(he_a.he_duration + he_b.he_duration + 40)}</td><td><a class="he_bookBtn" href="/detail.html?id=${he_a.he_id}&date=${he_data.date}">订第一程</a></td></tr>`).join('')}</tbody></table>` : '<p class="he_resultMsg">当前演示库未找到合适的中转接续，请尝试更换出发地或日期。</p>'}<p class="he-note" style="margin-top:10px">中转方案为课程演示计算，换乘时间请以车站实际引导为准。</p></section>`;
  });
  if (he_from && he_to) he_el('#he_transferForm').dispatchEvent(new Event('submit', { cancelable: true }));
}

/* ======================= 计次定期票 / 购票预填 / 候补 ======================= */
async function he_commuter() {
  he_pageFrame('计次·定期票', '车票 > 计次·定期票', `<div class="he_cardBlock"><h2>产品说明</h2><p style="color:#666;font-size:13px;line-height:1.9">计次·定期票适用于固定区间、固定乘车人的通勤出行。购买后在有效期内可多次乘坐指定区间列车，具体席别与使用规则以购票页面为准。</p></div>
    <div class="he_goodsGrid" style="grid-template-columns:repeat(3,1fr)">${[['20次计次票', '90天有效 · 20次乘车', '¥ 1,200 起'], ['60次计次票', '90天有效 · 60次乘车', '¥ 3,200 起'], ['30日定期票', '30天不限次乘车', '¥ 2,600 起']].map(([he_name, he_desc, he_price]) => `<div class="he_goods"><div class="he_thumb">🎫</div><strong>${he_name}</strong><span>${he_price}</span><small style="color:#999">${he_desc}</small><div style="margin-top:10px"><button type="button" class="he_button" data-buy="${he_name}" style="padding:5px 14px">立即购买</button></div></div>`).join('')}</div>
    <section class="he_queryForm" style="margin-top:14px"><h2 style="font-size:15px;border-left:3px solid #3b99fc;padding-left:9px;margin-bottom:12px">查询适用区间</h2><form id="he_commuterForm" class="he_fields"><label>出发站<input name="from" value="北京南" required></label><label>到达站<input name="to" value="上海虹桥" required></label><label>乘车人<input name="name" placeholder="姓名" required></label><button class="he_button" type="submit">查询产品</button></form><div id="he_commuterResult"></div></section>`);
  he_form('#he_commuterForm', he_data => { he_el('#he_commuterResult').innerHTML = `<section class="he_resultCard"><h2>${he_esc(he_data.from)} ⇄ ${he_esc(he_data.to)}</h2><p>可购买 20 次计次票、60 次计次票或 30 日定期票。</p><p class="he-note">计次票仅限指定乘车人使用，购买后需在 30 天内启用。</p></section>`; });
  he_all('[data-buy]').forEach(he_buttonEl => { he_buttonEl.onclick = () => { if (!he_saved('user', '')) { location.href = '/login.html?next=' + encodeURIComponent('/commuter.html'); return; } he_dialog('购买提示', [he_buttonEl.dataset.buy + '为课程演示产品。', '正式购买请前往中国铁路12306官方渠道。']); }; });
}
function he_prefilled() {
  const he_savedData = he_saved('prefill', null);
  he_pageFrame('购票预填', '车票 > 购票预填', `<div class="he_cardBlock"><h2>预填说明</h2><p style="color:#666;font-size:13px">提前填写乘车人、车次和席别信息，起售时可快速提交订单。预填信息仅保存在当前浏览器。</p></div>
    <section class="he_queryForm"><form id="he_prefillForm" class="he_stack" style="max-width:none"><div class="he_fields"><label>出发地<input name="from" value="${he_esc(he_savedData?.from || '北京南')}" required></label><label>到达地<input name="to" value="${he_esc(he_savedData?.to || '上海虹桥')}" required></label><label>乘车日期<input type="date" name="date" value="${he_esc(he_savedData?.date || he_today())}" required></label></div><div class="he_fields"><label>车次<input name="q" value="${he_esc(he_savedData?.q || 'G1')}"></label><label>席别<select name="seat"><option>二等座</option><option>一等座</option><option>商务座</option></select></label><label>乘车人<input name="name" value="${he_esc(he_savedData?.name || '')}" placeholder="姓名"></label></div>${he_feedback}<div class="he_row"><button class="he_button" type="submit">保存预填信息</button>${he_button('按预填信息查询', '/list.html', true)}</div></form><div id="he_prefillHint"></div></section>`);
  he_form('#he_prefillForm', he_data => { he_save('prefill', he_data); he_toast('预填信息已保存'); });
  if (he_savedData) he_el('#he_prefillHint').innerHTML = `<p class="he-note" style="margin-top:12px">已保存：${he_esc(he_savedData.from)} → ${he_esc(he_savedData.to)}　${he_esc(he_savedData.date)}　${he_esc(he_savedData.q)}　${he_esc(he_savedData.seat)}</p>`;
}
async function he_waitlist() {
  await he_api('/me');
  const he_list = he_saved('waitlist', []);
  he_pageFrame('候补订单', '订单 > 候补订单', `<div class="he_userLayout">${he_sideNav('waitlist')}<div><section class="he_queryForm"><h2 style="font-size:15px;border-left:3px solid #3b99fc;padding-left:9px;margin-bottom:12px">提交候补需求</h2><form id="he_waitForm" class="he_fields"><label>出发地<input name="from" value="北京南" required></label><label>到达地<input name="to" value="上海虹桥" required></label><label>乘车日期<input type="date" name="date" value="${he_today()}" required></label><label>车次<input name="q" placeholder="如 G1"></label><button class="he_button" type="submit">提交候补</button></form></section>
    <section class="he_cardBlock"><h2>我的候补订单</h2>${he_list.length ? `<table class="he_ticketTable"><thead><tr><th>候补区间</th><th>乘车日期</th><th>车次</th><th>状态</th><th>操作</th></tr></thead><tbody>${he_list.map((he_item, he_i) => `<tr><td>${he_esc(he_item.from)} → ${he_esc(he_item.to)}</td><td>${he_esc(he_item.date)}</td><td>${he_esc(he_item.q || '不限')}</td><td>候补中</td><td><button type="button" class="he_soft" data-wait="${he_i}">取消</button></td></tr>`).join('')}</tbody></table>` : '<p class="he_resultMsg">暂无候补订单。</p>'}</section></div></div>`);
  he_form('#he_waitForm', he_data => { he_save('waitlist', [...he_list, he_data]); he_toast('候补需求已提交'); location.reload(); });
  he_all('[data-wait]').forEach(he_buttonEl => { he_buttonEl.onclick = () => { he_save('waitlist', he_list.filter((_, he_i) => he_i !== Number(he_buttonEl.dataset.wait))); location.reload(); }; });
}

/* ======================= 本人车票 ======================= */
async function he_myTickets() {
  await he_api('/me');
  const he_list = (await he_api('/orders')).filter(he_order => he_order.he_active);
  he_pageFrame('本人车票', '订单 > 本人车票', `<div class="he_userLayout">${he_sideNav('tickets')}<div>${he_list.length ? he_list.map(he_order => { const he_parts = he_order.he_snapshot.split(' · '); return `<div class="he_ticketCard"><div class="he_ticketTop"><span>电子客票 · 已支付</span><span>订单号 ${he_order.he_id}</span></div><div class="he_ticketRoute"><div><b>${he_esc(he_parts[2] || '')}</b><br><span>${he_esc(he_parts[1] || '')}</span></div><div><span class="he_trainNo">${he_esc(he_parts[0] || '')}</span><br><span>${he_esc(he_order.he_date)}</span></div><div style="text-align:right"><b>${he_money(he_order.he_price)}</b><br><span>二等座</span></div></div><div class="he_ticketActions"><a class="he_soft" href="/orders.html">查看订单</a><button type="button" class="he_soft" data-ticketq="${he_order.he_id}">出示二维码</button></div></div>`; }).join('') : '<p class="he_resultMsg">暂无可出示的本人车票。</p>'}</div></div>`);
  he_all('[data-ticketq]').forEach(he_buttonEl => { he_buttonEl.onclick = () => he_dialog('电子客票', ['订单号：' + he_buttonEl.dataset.ticketq, '请使用居民身份证直接检票乘车。', '二维码为课程演示，不具实际效力。']); });
}

/* ======================= 电子发票 ======================= */
async function he_invoice() {
  await he_api('/me');
  const he_list = await he_api('/orders');
  he_pageFrame('电子发票', '订单 > 电子发票', `<div class="he_userLayout">${he_sideNav('invoice')}<div><section class="he_cardBlock"><h2>选择可开票订单</h2>${he_list.length ? `<table class="he_ticketTable"><thead><tr><th>选择</th><th>订单号</th><th>行程</th><th>乘车日期</th><th>金额</th></tr></thead><tbody>${he_list.map(he_order => `<tr><td><input type="checkbox" name="invoiceOrder" value="${he_order.he_id}" ${he_order.he_active ? '' : 'disabled'}></td><td>${he_order.he_id}</td><td style="text-align:left">${he_esc(he_order.he_snapshot)}</td><td>${he_esc(he_order.he_date)}</td><td class="he_seatPrice">${he_money(he_order.he_price)}</td></tr>`).join('')}</tbody></table>` : '<p class="he_resultMsg">暂无可开票订单。</p>'}</section>
    <section class="he_queryForm"><h2 style="font-size:15px;border-left:3px solid #3b99fc;padding-left:9px;margin-bottom:12px">发票信息</h2><form id="he_invoiceForm" class="he_stack" style="max-width:none"><div class="he_fields"><label>发票抬头<input name="title" value="个人" required></label><label>纳税人识别号<input name="tax" placeholder="个人可不填"></label><label>接收邮箱<input name="email" type="email" placeholder="用于接收电子发票" required></label></div>${he_feedback}<div class="he_row"><button class="he_button" type="submit">申请开票</button></div></form></section></div></div>`);
  he_form('#he_invoiceForm', he_data => {
    const he_checked = he_all('[name=invoiceOrder]:checked').map(he_box => he_box.value);
    if (!he_checked.length) throw Error('请选择需要开票的订单');
    he_dialog('开票成功', ['电子发票已生成，发票号码：INV' + Date.now().toString().slice(-8), '演示环境不发送邮件，请以实际12306为准。']);
  });
}

/* ======================= 餐饮特产 ======================= */
function he_dining() {
  const he_foods = [
    { name: '蜂蜜鸡腿谷物能量碗', price: 38, img: 'images/food/chicken-bowl.jpg', tag: '高铁热链', desc: '鸡腿肉、双色米、西蓝花、海鲜菇，淋蜂蜜芥末酱' },
    { name: '羽衣甘蓝鲜虾能量碗', price: 45, img: 'images/food/shrimp-bowl.jpg', tag: '高铁热链', desc: '鲜虾、果木烟熏鸡胸肉、羽衣甘蓝、藜麦' },
    { name: '双拼高铁盒饭', price: 30, img: 'images/food/rice-box.jpg', tag: '盒饭', desc: '红烧肉与黑椒鸡排双拼，搭配时令蔬菜' },
    { name: '酱卤鸭翅特产礼包', price: 68, img: 'images/food/gift-box.jpg', tag: '特产', desc: '酱卤鸭翅、鸭脖等便携装，适合旅途分享' }
  ];
  const he_cart = [];
  he_pageFrame('餐饮·特产', '商旅服务 > 餐饮·特产', `<section class="he_bookingCard he_bookingForm"><form class="he_fields" id="he_diningForm"><label>乘车日期<input type="date" name="date" value="${he_today()}" required></label><label>车次号<input name="q" value="G1" placeholder="G/D 字头车次" required></label><label>上车站<input name="station" value="北京南" required></label><button class="he_button" type="submit">查询餐食</button></form></section><div id="he_foodList"></div><section class="he_cardBlock" id="he_cartBox" hidden><h2>已选餐食</h2><div id="he_cartList"></div><div class="he_row" style="justify-content:space-between;margin-top:10px"><strong id="he_cartTotal" style="color:#f60"></strong><button type="button" class="he_button" id="he_cartSubmit">提交预订</button></div></section>`);
  const he_renderFood = () => {
    he_el('#he_foodList').innerHTML = `<div class="he_foodHead"><div><h2 class="he_sectionTitle" style="margin:0">G1 次列车可预订餐食</h2><p class="he-note" style="margin:4px 0 0">当日配送至座位，图片为铁路餐食实拍展示，商品以实际供应为准。</p></div><span class="he_foodBadge">铁路自营 · 冷链配送</span></div><div class="he_foodGrid">${he_foods.map((he_food, he_i) => `<article class="he_food"><div class="he_foodPic"><img src="${he_food.img}" alt="${he_food.name}" loading="lazy"><span class="he_foodTag">${he_food.tag}</span></div><strong>${he_food.name}</strong><p class="he_foodDesc">${he_food.desc}</p><div class="he_price">¥ ${he_food.price}</div><button type="button" class="he_soft" data-food="${he_i}" style="padding:3px 12px">加入预订</button></article>`).join('')}</div>`;
    he_all('[data-food]').forEach(he_buttonEl => { he_buttonEl.onclick = () => { he_cart.push(he_foods[Number(he_buttonEl.dataset.food)]); he_renderCart(); }; });
  };
  const he_renderCart = () => {
    he_el('#he_cartBox').hidden = false;
    he_el('#he_cartList').innerHTML = he_cart.map((he_item, he_i) => `<div class="he_cartLine"><span>${he_item.name}</span><span>¥ ${he_item.price} <button type="button" class="he_soft" data-del="${he_i}" style="padding:0 8px;margin-left:8px">删除</button></span></div>`).join('');
    he_el('#he_cartTotal').textContent = '合计：¥ ' + he_cart.reduce((he_sum, he_item) => he_sum + he_item.price, 0);
    he_all('[data-del]').forEach(he_buttonEl => { he_buttonEl.onclick = () => { he_cart.splice(Number(he_buttonEl.dataset.del), 1); he_renderCart(); }; });
  };
  he_form('#he_diningForm', he_data => { if (!/^[GDC]/.test(he_data.q.toUpperCase())) throw Error('仅支持 G、D、C 字头动车组列车'); he_renderFood(); he_toast('已加载该车次可预订餐食'); });
  he_el('#he_cartSubmit').onclick = () => { if (!he_cart.length) return he_toast('请先选择餐食'); if (!he_saved('user', '')) { location.href = '/login.html?next=' + encodeURIComponent('/dining.html'); return; } he_dialog('预订成功', ['餐食将在乘车当日配送至座位。', '课程演示订单，不产生实际支付。']); };
  he_renderFood();
}

/* ======================= 会员中心 ======================= */
async function he_member() {
  let he_user;
  try { he_user = await he_api('/me'); }
  catch (he_error) {
    if (he_error.status !== 401 && he_error.status !== 403) throw he_error;
    he_pageFrame('会员服务', '会员 > 铁路畅行会员', `<div class="he_memberBanner"><div><h2>铁路畅行会员</h2><p>注册会员，乘车累积积分，享受专属出行权益。</p></div><div class="he_points">12306<small>铁路会员积分服务</small></div></div>
      <div class="he_memberLevel" style="margin-top:14px"><div><strong>普通会员</strong><span>注册即享</span></div><div><strong>银卡会员</strong><span>3,000 积分</span></div><div><strong>金卡会员</strong><span>6,000 积分</span></div><div><strong>白金会员</strong><span>10,000 积分</span></div></div>
      <section class="he_cardBlock" id="benefit"><h2>会员权益</h2><ul class="he_infoList"><li><strong>购票积分</strong><span>每消费 1 元累积 5 积分</span></li><li><strong>积分兑换</strong><span>兑换车票、餐食券与铁路文创</span></li><li><strong>会员专享</strong><span>部分车站提供优先通道与候车服务</span></li><li><strong>积分有效期</strong><span>自乘车日起 12 个月</span></li></ul><div class="he_row" style="margin-top:14px"><a class="he_button" href="/login.html?next=${encodeURIComponent('/member.html')}">登录查看我的积分</a><a class="he_soft" href="/register.html">注册会员</a></div></section>`);
    return;
  }
  const he_points = 1000 + [...he_user.he_username].reduce((he_sum, he_char) => he_sum + he_char.charCodeAt(0), 0) % 8000;
  const he_level = he_points > 6000 ? '金卡会员' : he_points > 3000 ? '银卡会员' : '普通会员';
  he_pageFrame('会员中心', '会员 > 会员中心', `<div class="he_memberBanner"><div><h2>铁路畅行会员</h2><p>${he_esc(he_user.he_name || he_user.he_username)}，欢迎回来。乘车可累积积分，积分可兑换车票与礼品。</p></div><div class="he_points">${he_points}<small>可用积分</small></div></div>
    <div class="he_memberLevel" style="margin-top:14px"><div><strong>普通会员</strong><span>注册即享</span></div><div><strong>银卡会员</strong><span>3,000 积分</span></div><div><strong>金卡会员</strong><span>6,000 积分</span></div><div><strong>白金会员</strong><span>10,000 积分</span></div></div>
    <section class="he_cardBlock" id="points" style="margin-top:14px"><h2>积分账户</h2><table class="he_kvTable"><tr><td>会员等级</td><td>${he_level}</td></tr><tr><td>可用积分</td><td><b class="he_price">${he_points}</b></td></tr><tr><td>积分有效期</td><td>自乘车日起 12 个月</td></tr><tr><td>积分规则</td><td>乘车积分 = 票面票价 × 5</td></tr></table></section>
    <section class="he_cardBlock" id="exchange"><h2>积分兑换</h2><div class="he_goodsGrid">${[['10 元购票红包', '800 积分'], ['高铁餐食券', '1,200 积分'], ['铁路文创礼品', '2,000 积分'], ['贵宾候车服务', '3,500 积分']].map(([he_name, he_price]) => `<div class="he_goods"><div class="he_thumb">礼</div><strong>${he_name}</strong><span>${he_price}</span><button type="button" class="he_soft" data-exchange="${he_name}" style="padding:3px 12px">兑换</button></div>`).join('')}</div></section>
    <section class="he_cardBlock" id="benefit"><h2>会员专享</h2><ul class="he_infoList"><li><strong>购票积分</strong><span>每消费 1 元累积 5 积分</span></li><li><strong>优先服务</strong><span>部分车站提供会员优先通道</span></li><li><strong>积分兑换</strong><span>积分可兑换车票、餐食与礼品</span></li></ul></section>`);
  he_all('[data-exchange]').forEach(he_buttonEl => { he_buttonEl.onclick = () => he_dialog('兑换提示', [he_buttonEl.dataset.exchange + '为课程演示商品。', '正式兑换请前往中国铁路12306会员中心。']); });
}

/* ======================= 行程助手 / 出行指南 ======================= */
function he_assistant() {
  he_pageFrame('行程助手', '服务 > 行程助手', `<div class="he_infoLayout"><aside class="he_infoSide"><h3>智能服务</h3><a aria-current="page" href="/assistant.html">行程助手</a><a href="/help.html">帮助中心</a><a href="/query.html?type=timetable">时刻表查询</a><a href="/service.html">温馨服务</a></aside><section class="he_queryForm"><p class="he-note" style="margin-bottom:14px">告诉助手你想去哪里、什么时候出发，以及有哪些偏好。</p><form class="he_form" id="he_assistant" style="max-width:none"><label>你的出行问题<textarea name="question" required maxlength="500" placeholder="例如：周六从大连去沈阳，下午才有空，行程怎么安排？"></textarea></label>${he_feedback}<div class="he_row"><button class="he_button" type="submit">生成行程建议</button></div><p class="he_note he_answer" id="he_answer" aria-live="polite" hidden></p></form></section></div>`);
  he_form('#he_assistant', async he_data => {
    const he_answer = he_el('#he_answer'); he_answer.hidden = false; he_answer.textContent = '正在生成建议…';
    try { he_answer.textContent = (await he_api('/assistant', 'POST', he_data)).answer; }
    catch (he_error) { he_answer.hidden = true; throw he_error; }
  });
}
async function he_guide() { return he_help(); }

/* ======================= 登录/注册（app 内备用） ======================= */
function he_authPage() {
  const he_register = he_page.endsWith('register');
  const he_admin = he_scope === 'admin';
  const he_prefix = he_admin ? 'admin-' : '';
  const he_action = he_register ? '注册' : '登录';
  he_pageFrame(he_action, (he_admin ? '后台' : '账户') + ' > ' + he_action, `<section class="${he_register ? 'he_registerLayout' : 'he_loginLayout'}" style="margin-top:0"><form class="he_panel he_form he_authForm" id="he_auth">
    <h2>${he_register ? '账户信息' : '账号登录'}</h2>
    <label>账号<input name="username" required minlength="3" maxlength="40" pattern="[A-Za-z0-9_]{3,40}" autocomplete="username" placeholder="请输入课程账号"></label>
    <label>密码<input type="password" name="password" required minlength="8" maxlength="72" autocomplete="${he_register ? 'new-password' : 'current-password'}" placeholder="请输入密码"></label>
    ${he_register ? '<label>确认密码<input name="confirm" type="password" required maxlength="72" autocomplete="new-password" placeholder="再次输入密码"></label><label>昵称<input name="name" required maxlength="50" autocomplete="nickname" placeholder="输入演示昵称"></label>' : ''}
    ${he_register && he_admin ? '<label>管理员邀请码<input name="invite" type="password" required maxlength="200" autocomplete="off"></label>' : ''}
    ${he_feedback}<button class="he_button" type="submit">${he_register ? '完成注册' : '立即登录'}</button>
    <div class="he_row">${he_button(he_register ? '已有账号，去登录' : '尚无账号，去注册', '/' + he_prefix + (he_register ? 'login' : 'register') + '.html' + location.search, true)}</div></form>
    <aside class="he_panel he_authHelp"><h2>${he_admin ? '后台管理' : '12306 账户'}</h2><p>${he_register ? '注册后可查询课程车次、模拟预订并管理订单。' : '登录后可查看订单、乘车人和会员积分。'}</p></aside></section>`);
  he_form('#he_auth', async he_data => {
    if (he_register && he_data.password !== he_data.confirm) throw Error('两次输入的密码不一致');
    delete he_data.confirm;
    const he_response = await he_api((he_admin ? '/admin/' : '/auth/') + (he_register ? 'register' : 'login'), 'POST', he_data);
    he_save(he_scope, he_response.token);
    he_save('name', he_response.user?.he_name || '');
    const he_next = he_params.get('next') || '';
    const he_allowed = he_admin ? /^\/admin\.html$/ : /^\/(profile|account|detail|orders|index|list|member|invoice|waitlist|my-tickets)\.html(?:\?.*)?$/;
    location.href = he_allowed.test(he_next) ? he_next : (he_admin ? '/admin.html' : '/profile.html');
  });
}
async function he_adminPlaceholder() {
  he_pageFrame('后台管理', '后台 > 管理', '<div class="he_panel">正在加载后台管理…</div>');
}

/* ======================= 启动 ======================= */
const he_renderers = {
  list: he_list, detail: he_detail, orders: he_orders, profile: he_profile, account: he_account,
  query: he_query, service: he_service, info: he_info, notice: he_notice, help: he_help, credit: he_credit,
  transfer: he_transfer, commuter: he_commuter, prefilled: he_prefilled, waitlist: he_waitlist,
  'my-tickets': he_myTickets, invoice: he_invoice, dining: he_dining, member: he_member,
  assistant: he_assistant, guide: he_guide,
  login: he_authPage, register: he_authPage, 'admin-login': he_authPage, 'admin-register': he_authPage,
  admin: he_adminPlaceholder
};
window.he_lib = { el: he_el, all: he_all, esc: he_esc, api: he_api, toast: he_toast, dialog: he_dialog, form: he_form, params: he_params, today: he_today, saved: he_saved, save: he_save, crumb: he_crumb, frame: he_pageFrame, feedback: he_feedback };
window.he_of = window.he_of || {};
he_of.type = he_params.get('type') || '';
const he_ofRender = window.he_of[he_page + (he_params.get('type') ? '-' + he_params.get('type') : '')] || window.he_of[he_page];
const he_render = he_ofRender || he_renderers[he_page];
if (he_render) Promise.resolve().then(() => he_render(he_main)).catch(he_error => {
  if (!(['orders', 'profile', 'account', 'member', 'invoice', 'waitlist', 'my-tickets', 'dining'].includes(he_page) && he_loginRequired(he_error))) {
    const he_target = he_el('#he_results') || he_el('#he_queryResult') || he_el('#he_orderRows');
    if (he_target) he_target.innerHTML = `<p class="he_resultMsg">${he_esc(he_error.message)}</p>`;
    else he_pageFrame('页面暂不可用', '提示', `<div class="he_panel">${he_esc(he_error.message)}<div style="margin-top:12px">${he_button('返回首页', '/index.html')}</div></div>`, true);
  }
});
