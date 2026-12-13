/* 何秦剑 | 24001010418 | 2026-12-03 | Codex GPT-6 */
/* 中国铁路12306首页交互（官方页面结构与本地后端对接） */
(function () {
  'use strict';

  var he_D = window.DATA || {};
  var he_qs = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var he_qsa = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  var he_DAY = 86400000;
  var he_PRESALE = 15;
  var he_HISTORY_KEY = 'k12306_search_history';
  var he_today = he_startOfDay(new Date());
  var he_maxDate = new Date(he_today.getTime() + (he_PRESALE - 1) * he_DAY);

  function he_startOfDay(d) { var x = new Date(d.getTime()); x.setHours(0, 0, 0, 0); return x; }
  function he_pad(n) { return n < 10 ? '0' + n : '' + n; }
  function he_fmtDate(d) { return d.getFullYear() + '-' + he_pad(d.getMonth() + 1) + '-' + he_pad(d.getDate()); }
  function he_parseDate(s) {
    var m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(String(s || '').trim());
    return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
  }
  function he_esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ============ 轻提示 / 对话框 ============ */
  var he_toastEl = null, he_toastTimer = null;
  function he_toast(msg) {
    if (!he_toastEl) { he_toastEl = document.createElement('div'); he_toastEl.className = 'he_toast'; document.body.appendChild(he_toastEl); }
    he_toastEl.textContent = msg;
    he_toastEl.classList.add('show');
    clearTimeout(he_toastTimer);
    he_toastTimer = setTimeout(function () { he_toastEl.classList.remove('show'); }, 2000);
  }

  function he_dialog(title, lines) {
    var mask = document.createElement('div');
    mask.className = 'he_mask';
    mask.innerHTML = '<div class="he_popup"><h3>' + he_esc(title) + '</h3><div class="he_popupBd">' +
      lines.map(function (l) { return '<p>' + he_esc(l) + '</p>'; }).join('') +
      '</div><div class="he_popupFt"><a href="javascript:;" class="btn btn-primary">确 定</a></div></div>';
    document.body.appendChild(mask);
    function he_close() { mask.remove(); }
    mask.addEventListener('click', function (e) { if (e.target === mask || e.target.closest('.btn')) he_close(); });
  }

  /* ============ 链接路由：官网链接 -> 本地对应功能页 ============ */
  function he_mapHref(href, type, label) {
    label = (label || '').replace(/\s+/g, '');
    if (!href) return (type === '5' || /旅游|更多/.test(label)) ? '/info.html?type=tourism' : '';
    if (href.charAt(0) === '#') return '/index.html' + href;
    if (href.indexOf('index.html') === 0) {
      if (/会员管理/.test(label)) return '/member.html';
      if (/积分账户/.test(label)) return '/member.html#points';
      if (/积分兑换/.test(label)) return '/member.html#exchange';
      if (/会员专享/.test(label)) return '/member.html#benefit';
      return type === '3' ? '/member.html' + href.slice(10) : '/index.html' + href.slice(10);
    }
    if (href.indexOf('leftTicket/init') === 0) return href.indexOf('linktypeid=wf') > 0 ? '/list.html?round=1' : '/list.html';
    if (href.indexOf('lcQuery/init') === 0) return '/transfer.html';
    if (href.indexOf('resources/login') === 0) return '/login.html';
    if (href.indexOf('regist/') === 0) return '/register.html';
    if (href.indexOf('view/train_order') === 0) {
      if (href.indexOf('typefilt=2') > 0) return '/orders.html?type=2&tab=active';
      return '/orders.html';
    }
    if (href.indexOf('view/prefilled_order_center') === 0) return '/waitlist.html';
    if (href.indexOf('view/olympic_login') === 0) return '/orders.html?type=2&tab=active';
    if (href.indexOf('view/lineUp_order') === 0) return '/waitlist.html';
    if (href.indexOf('view/commutation_index') === 0) return '/commuter.html';
    if (href.indexOf('view/prefilled_home') === 0) return '/prefilled.html';
    if (href.indexOf('view/commutation_order') === 0 || href.indexOf('view/commutation_ticket_order') === 0) return '/orders.html?tab=commuter';
    if (href.indexOf('view/invoice_index') === 0) return '/invoice.html';
    if (href.indexOf('view/compensate_ticket') === 0) return '/orders.html?tab=supplement';
    if (href.indexOf('view/personal_travel') === 0) return '/my-tickets.html';
    if (href.indexOf('queryMyOrder') === 0) return '/dining.html';
    if (href.indexOf('view/my_insurance') === 0) return '/info.html?type=insurance';
    if (href.indexOf('view/information') === 0) return '/account.html?tab=info';
    if (href.indexOf('view/userSecurity') === 0) return '/account.html?tab=security';
    if (href.indexOf('view/passengers') === 0) return '/account.html?tab=passengers';
    if (href.indexOf('view/address_init') === 0) return '/account.html?tab=address';
    if (href.indexOf('view/icentre_serviceQuery') === 0) return '/service.html';
    if (href.indexOf('welcome.html') === 0) return '/member.html';
    if (href.indexOf('view/index') === 0) return '/profile.html';
    if (href.indexOf('czyd') === 0) return '/service.html?type=station';
    if (href.indexOf('zcfc') === 0) return '/service.html?type=scenery';
    if (href.indexOf('assistant') === 0) return '/assistant.html';
    if (href.indexOf('queryDishonest') === 0) return '/credit.html';
    if (href.indexOf('zxdt/') === 0) return '/notice.html';
    if (href.indexOf('queryTrainInfo') === 0) return '/query.html?type=timetable';
    if (href.indexOf('view/queryPublicIndex') === 0) return '/query.html?type=price';
    if (href.indexOf('view/onTimeOrLate') === 0) return '/query.html?type=ontime';
    if (href.indexOf('view/infos/ticket_check') === 0) return '/query.html?type=checkin';
    if (href.indexOf('view/infos/sale_time') === 0) return '/query.html?type=sale';
    if (href.indexOf('view/infos/jiaotong') === 0) return '/query.html?type=jiaotong';
    if (href.indexOf('queryAgencySellTicket') === 0) return '/query.html?type=agency';
    if (href.indexOf('view/infos/service_number') === 0) return '/query.html?type=phone';
    if (href.indexOf('view/infos/train-query-status') === 0) return '/query.html?type=status';
    if (href.indexOf('view/icentre_qxyyInfo') === 0) return '/service.html?type=special';
    if (href.indexOf('view/icentre_lostInfo') === 0) return '/service.html?type=lost';
    if (href.indexOf('view/station/custom_PickUp') === 0) return '/service.html?type=pickup';
    if (href.indexOf('view/station/shared_Car') === 0) return '/service.html?type=car';
    if (href.indexOf('view/station/hand') === 0) return '/service.html?type=luggage';
    if (href.indexOf('view/snow_checkedBaggage') === 0) return '/service.html?type=ski';
    if (href.indexOf('view/advice_adviceInfo') === 0) return '/service.html?type=feedback';
    if (href.indexOf('view/elderly_tickets') === 0) return '/info.html?type=elderly';
    if (href.indexOf('view/station/train_intro') === 0) return '/info.html?type=trainIntro';
    if (href.indexOf('view/ticket/zt_card') === 0) return '/info.html?type=ztCard';
    if (href.indexOf('view/ticket/international_train') === 0) return '/info.html?type=international';
    if (href.indexOf('view/group/group_management') === 0) return href.indexOf('type=1') > 0 ? '/info.html?type=groupWorker' : '/info.html?type=groupStudent';
    if (href.indexOf('resources/images/businessLicense.pdf') === 0) return 'https://www.12306.cn/resources/images/businessLicense.pdf';
    if (href.indexOf('gonggao/') === 0) {
      if (href.indexOf('help') > 0) return '/help.html';
      if (href.indexOf('ticketType') > 0) return '/info.html?type=onlineBooking';
      if (href.indexOf('ticketWindow') > 0) return '/info.html?type=ticketWindow';
      if (href.indexOf('windowEndorse') > 0) return '/info.html?type=changeRule';
      if (href.indexOf('windowRefund') > 0) return '/info.html?type=onlineRefund';
      if (href.indexOf('saleTicketMeans') > 0) {
        if (href.indexOf('means5') > 0) return '/info.html?type=realName';
        if (href.indexOf('means7') > 0) return '/info.html?type=ruleHk';
        if (href.indexOf('means6') > 0) return '/info.html?type=ruleProhibit';
        return '/info.html?type=ruleReg';
      }
      if (href.indexOf('realNameTicket') > 0) return '/info.html?type=realName';
      if (href.indexOf('onlineBooking') > 0) return '/info.html?type=onlineBooking';
      if (href.indexOf('onlineRefund') > 0) return '/info.html?type=onlineRefund';
      if (href.indexOf('luggage') > 0) return '/info.html?type=luggage';
      if (href.indexOf('enterAndExit') > 0) return '/info.html?type=enterExit';
      if (href.indexOf('ticketLost') > 0) return '/info.html?type=ticketLost';
      if (href.indexOf('sgc') > 0) return '/info.html?type=sgc';
      if (href.indexOf('gsgcp') > 0) return '/info.html?type=gsgcp';
    }
    return '';
  }

  function he_initRouting() {
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a');
      if (!a) return;
      var g = a.getAttribute('name') === 'g_href' ? a : null;
      if (!g) return;
      var href = g.getAttribute('data-href') || '';
      var external = /^https?:/i.test(href) || g.getAttribute('data-target') === '_blank';
      var target = he_mapHref(href, g.getAttribute('data-type'), (g.textContent || '').trim());
      if (external && /^https?:/i.test(href)) {
        e.preventDefault();
        window.open(href, g.getAttribute('data-target') === '_blank' ? '_blank' : '_self');
        return;
      }
      if (target) { e.preventDefault(); location.href = target; }
    });
  }

  /* ============ 登录状态 ============ */
  function he_initLoginState() {
    var loginBox = he_qs('#J-header-login'), logoutBox = he_qs('#J-header-logout');
    var token = '';
    try { token = JSON.parse(localStorage.getItem('he_user') || '""') || ''; } catch (e) { token = ''; }
    function he_showGuest() { if (loginBox) loginBox.style.display = ''; if (logoutBox) logoutBox.style.display = 'none'; }
    function he_showUser(name) {
      var nameEl = logoutBox && logoutBox.querySelector('.menu-nav-my-hd');
      if (nameEl) nameEl.textContent = name;
      if (loginBox) loginBox.style.display = 'none';
      if (logoutBox) logoutBox.style.display = '';
    }
    var out = he_qs('#regist_out');
    if (out) out.addEventListener('click', function () {
      fetch('/api/auth/logout', { method: 'POST', headers: { Authorization: 'Bearer ' + token } }).catch(function () {});
      localStorage.removeItem('he_user');
      he_showGuest();
      he_toast('已退出登录');
    });
    if (!token) { he_showGuest(); return; }
    fetch('/api/me', { headers: { Authorization: 'Bearer ' + token } })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (res.code !== 0 || !res.data) throw Error('未登录');
        he_showUser(res.data.he_name || res.data.he_username);
      })
      .catch(function () { localStorage.removeItem('he_user'); he_showGuest(); });
    if (logoutBox) logoutBox.style.display = 'none';
  }

  /* ============ 顶部工具：无障碍 / 敬老版 ============ */
  function he_initToolbar() {
    var access = he_qs('#toolbarSwitch');
    if (access) access.addEventListener('click', function (e) {
      e.preventDefault();
      document.body.classList.toggle('he_access');
      he_toast(document.body.classList.contains('he_access') ? '已开启大字阅读模式' : '已恢复标准显示');
    });
    var elderly = he_qs('#caringEdition');
    if (elderly) elderly.addEventListener('click', function (e) {
      e.preventDefault();
      document.body.classList.toggle('he_elderly');
      he_toast(document.body.classList.contains('he_elderly') ? '已切换到敬老版显示' : '已恢复标准版');
    });
  }

  /* ============ 轮播图 ============ */
  var he_slideIndex = 0, he_slideTimer = null;
  function he_initCarousel() {
    var bd = he_qs('.fullSlide .bd ul'), dots = he_qs('.fullSlide .hd ul');
    if (!bd || !dots) return;
    var slides = he_qsa('li', bd);
    if (!slides.length) return;
    dots.innerHTML = slides.map(function (s, i) { return '<li class="' + (i === 0 ? 'on' : '') + '">' + (i + 1) + '</li>'; }).join('');
    function he_go(i) {
      he_slideIndex = (i + slides.length) % slides.length;
      slides.forEach(function (s, j) { s.classList.toggle('on', j === he_slideIndex); });
      he_qsa('li', dots).forEach(function (d, j) { d.classList.toggle('on', j === he_slideIndex); });
    }
    he_go(0);
    he_qsa('li', dots).forEach(function (d, i) { d.addEventListener('click', function () { he_go(i); he_restart(); }); });
    function he_restart() { clearInterval(he_slideTimer); he_slideTimer = setInterval(function () { he_go(he_slideIndex + 1); }, 5000); }
    he_restart();
  }

  /* ============ 查询面板切换 ============ */
  function he_initSideMenu() {
    var side = he_qs('.search-side');
    if (!side) return;
    var items = he_qsa('li', side), mains = he_qsa('.search-main-item');
    items.forEach(function (li, i) {
      li.addEventListener('click', function () {
        items.forEach(function (x, j) { x.classList.toggle('active', j === i); });
        mains.forEach(function (p, j) { p.style.display = j === i ? 'block' : 'none'; });
        he_hidePicker();
      });
    });
  }

  function he_initTabSets() {
    he_qsa('.search-main-tab').forEach(function (root) {
      var hd = he_qs('.search-tab-hd', root), bd = he_qs('.search-tab-bd', root);
      if (!hd || !bd) return;
      var tabs = he_qsa('li', hd), panels = he_qsa('.search-tab-item', bd);
      tabs.forEach(function (tab, i) {
        tab.addEventListener('click', function () {
          tabs.forEach(function (t, j) { t.classList.toggle('active', j === i); });
          panels.forEach(function (p, j) { p.style.display = j === i ? 'block' : 'none'; });
          he_hidePicker();
        });
      });
    });
  }

  function he_initCheckbox() {
    he_qsa('.check-list li, .radio-list li').forEach(function (li) {
      li.addEventListener('click', function () {
        var isRadio = !!li.closest('.radio-list');
        var group = li.parentNode;
        if (isRadio) he_qsa('li', group).forEach(function (x) { x.classList.remove('active'); });
        li.classList.toggle(isRadio ? 'active' : 'checked', isRadio ? true : !li.classList.contains('checked'));
      });
    });
  }

  /* ============ 日期选择器 ============ */
  var he_picker = null, he_pickerInput = null, he_pickerMonth = null;
  function he_monthKey(d) { return d.getFullYear() * 100 + d.getMonth(); }
  function he_ensurePicker() {
    if (he_picker) return he_picker;
    he_picker = document.createElement('div');
    he_picker.className = 'he_datepicker';
    he_picker.innerHTML = '<div class="dp-hd"><span class="dp-nav dp-prev">&lsaquo;</span><span class="dp-title"></span><span class="dp-nav dp-next">&rsaquo;</span></div>' +
      '<div class="dp-week"><span>日</span><span>一</span><span>二</span><span>三</span><span>四</span><span>五</span><span>六</span></div><div class="dp-days"></div>';
    document.body.appendChild(he_picker);
    he_picker.addEventListener('mousedown', function (e) { e.preventDefault(); });
    he_picker.addEventListener('click', he_onPickerClick);
    return he_picker;
  }
  function he_renderPicker() {
    var y = he_pickerMonth.getFullYear(), m = he_pickerMonth.getMonth();
    var first = new Date(y, m, 1).getDay(), count = new Date(y, m + 1, 0).getDate();
    he_picker.querySelector('.dp-title').textContent = y + '年' + (m + 1) + '月';
    he_picker.querySelector('.dp-prev').classList.toggle('disabled', he_monthKey(he_pickerMonth) <= he_monthKey(he_today));
    he_picker.querySelector('.dp-next').classList.toggle('disabled', he_monthKey(he_pickerMonth) >= he_monthKey(he_maxDate));
    var cur = he_pickerInput ? he_parseDate(he_pickerInput.value) : null, html = '';
    for (var i = 0; i < first; i++) html += '<span class="dp-day empty"></span>';
    for (var d = 1; d <= count; d++) {
      var date = new Date(y, m, d), cls = 'dp-day';
      if (date < he_today || date > he_maxDate) cls += ' disabled';
      if (date.getTime() === he_today.getTime()) cls += ' today';
      if (cur && date.getTime() === cur.getTime()) cls += ' on';
      html += '<span class="' + cls + '" data-date="' + he_fmtDate(date) + '">' + d + '</span>';
    }
    he_picker.querySelector('.dp-days').innerHTML = html;
  }
  function he_onPickerClick(e) {
    var prev = e.target.closest('.dp-prev'), next = e.target.closest('.dp-next');
    if (prev || next) {
      var btn = prev || next;
      if (btn.classList.contains('disabled')) return;
      he_pickerMonth = new Date(he_pickerMonth.getFullYear(), he_pickerMonth.getMonth() + (next ? 1 : -1), 1);
      he_renderPicker(); return;
    }
    var day = e.target.closest('.dp-day');
    if (!day || day.classList.contains('disabled') || day.classList.contains('empty') || !he_pickerInput) return;
    he_pickerInput.value = day.getAttribute('data-date');
    he_pickerInput.setAttribute('data-value', day.getAttribute('data-date'));
    he_hidePicker();
  }
  function he_showPicker(input) {
    he_ensurePicker();
    he_pickerInput = input;
    var base = he_parseDate(input.value) || he_today;
    he_pickerMonth = new Date(base.getFullYear(), base.getMonth(), 1);
    he_renderPicker();
    he_picker.style.display = 'block';
    var r = input.getBoundingClientRect();
    var left = r.left + window.pageXOffset, pw = he_picker.offsetWidth;
    if (left + pw > document.documentElement.clientWidth - 8) left = r.right + window.pageXOffset - pw;
    he_picker.style.left = Math.max(4, left) + 'px';
    he_picker.style.top = (r.bottom + window.pageYOffset + 4) + 'px';
  }
  function he_hidePicker() { if (he_picker) he_picker.style.display = 'none'; he_pickerInput = null; }

  function he_initDatePickers() {
    he_qsa('.input-data input').forEach(function (input) {
      input.placeholder = '请选择日期';
      if (input.value) input.value = he_fmtDate(he_parseDate(input.value) || he_today);
      input.addEventListener('click', function () { he_showPicker(input); });
      input.addEventListener('focus', function () { he_showPicker(input); });
    });
    he_qsa('.icon-date').forEach(function (ic) {
      ic.addEventListener('click', function () {
        var el = document.getElementById(ic.getAttribute('data-click'));
        if (el) he_showPicker(el);
      });
    });
    document.addEventListener('click', function (e) {
      if (he_picker && he_picker.style.display === 'block' && !he_picker.contains(e.target) && e.target !== he_pickerInput) he_hidePicker();
    });
  }

  /* ============ 车站联想 ============ */
  function he_bindStation(input) {
    var box = input.closest('.input-box') || input.parentNode;
    var drop = document.createElement('ul');
    drop.className = 'typeahead dropdown-menu he_stationDrop';
    box.appendChild(drop);
    var hidden = box.querySelector('input[type=hidden]');
    var list = [], active = -1;
    function he_close() { drop.style.display = 'none'; active = -1; }
    function he_choose(st) {
      input.value = st[0];
      input.setAttribute('data-station', st[0]);
      if (hidden) hidden.value = st[0];
      he_close();
    }
    function he_render() {
      drop.innerHTML = list.map(function (s, i) {
        return '<li class="' + (i === active ? 'active' : '') + '" data-i="' + i + '"><a href="javascript:;">' +
          he_esc(s[0]) + '<span class="he_stationPy">' + he_esc(s[1]) + '</span></a></li>';
      }).join('');
    }
    function he_search() {
      var q = input.value.trim().toLowerCase();
      input.removeAttribute('data-station');
      if (hidden) hidden.value = '';
      if (!q) { he_close(); return; }
      list = (he_D.stations || []).filter(function (s) {
        return s[0].indexOf(q) >= 0 || s[1].indexOf(q) === 0 || s[2].indexOf(q) === 0;
      }).slice(0, 12);
      if (!list.length) { he_close(); return; }
      active = -1; he_render(); drop.style.display = 'block';
    }
    input.addEventListener('input', he_search);
    input.addEventListener('focus', function () { if (input.value.trim()) he_search(); });
    input.addEventListener('keydown', function (e) {
      if (drop.style.display !== 'block') return;
      if (e.key === 'ArrowDown') { e.preventDefault(); active = (active + 1) % list.length; he_render(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); active = (active - 1 + list.length) % list.length; he_render(); }
      else if (e.key === 'Enter') { e.preventDefault(); he_choose(active >= 0 ? list[active] : list[0]); }
      else if (e.key === 'Escape') he_close();
    });
    drop.addEventListener('mousedown', function (e) {
      var li = e.target.closest('li');
      if (!li) return;
      e.preventDefault(); he_choose(list[+li.getAttribute('data-i')]);
    });
    input.addEventListener('blur', function () { setTimeout(he_close, 160); });
  }

  function he_initStations() {
    he_qsa('.input-city input[type=text]').forEach(function (input) {
      var lab = input.closest('.form-item') && input.closest('.form-item').querySelector('.form-label');
      input.placeholder = '简拼/全拼/汉字';
      he_bindStation(input);
    });
    he_qsa('.input-city input[type=text]').forEach(function (i) {
      if (!i.value) i.placeholder = '请输入或选择车站';
    });
  }

  function he_swapPair(id) {
    var btn = document.getElementById(id);
    if (!btn) return;
    btn.addEventListener('click', function () {
      var box = btn.closest('.form-item-group') || btn.closest('.search-form');
      var texts = he_qsa('.input-city input[type=text]', box);
      if (texts.length < 2) return;
      var a = texts[0], b = texts[1];
      var tv = a.value, sv = a.getAttribute('data-station');
      a.value = b.value; b.value = tv;
      a.setAttribute('data-station', b.getAttribute('data-station') || '');
      b.setAttribute('data-station', sv || '');
      var ha = a.parentNode.querySelector('input[type=hidden]'), hb = b.parentNode.querySelector('input[type=hidden]');
      if (ha && hb) { var hv = ha.value; ha.value = hb.value; hb.value = hv; }
    });
  }

  /* ============ 搜索历史 ============ */
  function he_getHistory() { try { return JSON.parse(localStorage.getItem(he_HISTORY_KEY)) || []; } catch (e) { return []; } }
  function he_setHistory(arr) { try { localStorage.setItem(he_HISTORY_KEY, JSON.stringify(arr.slice(0, 12))); } catch (e) {} }
  function he_addHistory(from, to) {
    if (!from || !to) return;
    var key = from + '-' + to;
    var list = he_getHistory().filter(function (x) { return x !== key; });
    list.unshift(key); he_setHistory(list);
  }
  function he_renderHistory() {
    var ul = he_qs('#history_ul');
    if (!ul) return;
    var list = he_getHistory();
    ul.innerHTML = list.length ? list.map(function (x) {
      var p = x.split('-');
      return '<li><a href="javascript:;" data-from="' + he_esc(p[0]) + '" data-to="' + he_esc(p[1]) + '">' + he_esc(p[0]) + ' - ' + he_esc(p[1]) + '</a></li>';
    }).join('') : '<li><span style="color:#999">暂无搜索历史</span></li>';
    he_qsa('a[data-from]', ul).forEach(function (a) {
      a.addEventListener('click', function () {
        var from = he_qs('#fromStationText'), to = he_qs('#toStationText');
        if (from) from.value = a.getAttribute('data-from');
        if (to) to.value = a.getAttribute('data-to');
        he_toast('已填入历史行程，请选择出发日期');
      });
    });
    var clear = he_qs('.search-history-btn a');
    if (clear && !clear.getAttribute('data-bound')) {
      clear.setAttribute('data-bound', '1');
      clear.addEventListener('click', function () { he_setHistory([]); he_renderHistory(); he_toast('已删除搜索历史'); });
    }
  }

  /* ============ 查询 ============ */
  function he_valOf(input) {
    if (!input) return '';
    return (input.getAttribute('data-station') || input.value || '').trim();
  }
  function he_need(input, msg) {
    if (input && input.value.trim()) return true;
    he_toast(msg); if (input) input.focus(); return false;
  }
  function he_openList(params) {
    var url = new URL('/list.html', location.origin);
    Object.keys(params).forEach(function (k) { if (params[k]) url.searchParams.set(k, params[k]); });
    location.href = url.href;
  }

  function he_initSearch() {
    var one = he_qs('#search_one');
    if (one) one.addEventListener('click', function () {
      var from = he_qs('#fromStationText'), to = he_qs('#toStationText'), date = he_qs('#train_date');
      if (!he_need(from, '请输入出发地') || !he_need(to, '请输入到达地')) return;
      if (he_valOf(from) === he_valOf(to)) { he_toast('出发地与到达地不能相同'); return; }
      if (!he_need(date, '请选择出发日期')) return;
      he_addHistory(he_valOf(from), he_valOf(to)); he_renderHistory();
      he_openList({ from: he_valOf(from), to: he_valOf(to), date: date.value, fast: he_qs('#isHighDan.checked') ? '1' : '' });
    });

    var two = he_qs('#search_two');
    if (two) two.addEventListener('click', function () {
      var from = he_qs('#fromStationFanText'), to = he_qs('#toStationFanText'), he_go = he_qs('#go_date'), back = he_qs('#from_date');
      if (!he_need(from, '请输入出发地') || !he_need(to, '请输入到达地')) return;
      if (he_valOf(from) === he_valOf(to)) { he_toast('出发地与到达地不能相同'); return; }
      if (!he_need(he_go, '请选择出发日期') || !he_need(back, '请选择返程日期')) return;
      if (back.value < he_go.value) { he_toast('返程日期不能早于出发日期'); return; }
      he_addHistory(he_valOf(from), he_valOf(to)); he_renderHistory();
      he_openList({ from: he_valOf(from), to: he_valOf(to), date: he_go.value, return: back.value, fast: he_qs('#isHigh.checked') ? '1' : '' });
    });

    var three = he_qs('#search_three');
    if (three) three.addEventListener('click', function () {
      var from = he_qs('#fromStationSerialText'), to = he_qs('#toStationSerialText'), date = he_qs('#serial_date');
      if (!he_need(from, '请输入出发地') || !he_need(to, '请输入到达地') || !he_need(date, '请选择乘车日期')) return;
      he_openList({ from: he_valOf(from), to: he_valOf(to), date: date.value, transfer: '1' });
    });

    var refund = he_qs('#refund_button');
    if (refund) refund.addEventListener('click', function () { location.href = '/orders.html'; });

    var common = { bie_button: 'zwd', check_button: 'checkin', sell_button: 'sale', weather_button: 'weather' };
    Object.keys(common).forEach(function (id) {
      var btn = he_qs('#' + id);
      if (!btn) return;
      btn.addEventListener('click', function () { he_showCommon(common[id]); });
    });
    var dinner = he_qs('#search_four');
    if (dinner) dinner.addEventListener('click', function () {
      var date = he_qs('#dinner_date'), train = he_qs('#dinner_sub_mun');
      if (!he_need(date, '请选择出发日期')) return;
      if (!train.value.trim()) { he_toast('请输入出发车次'); train.focus(); return; }
      var no = train.value.trim().toUpperCase();
      if (!/^[GD]/.test(no)) { he_toast('仅支持G、D字头的动车组列车'); train.focus(); return; }
      he_dialog('餐饮•特产预订', [date.value + ' ' + no + ' 次列车', '餐食与特产预订服务为课程演示，正式出行请以12306客户端为准。']);
    });
  }

  function he_showCommon(kind) {
    if (kind === 'zwd') {
      var st = he_qs('#stationValueText'), tr = he_qs('#numberValue');
      if (!he_need(st, '请输入车站')) return;
      var no = tr.value.trim().toUpperCase();
      var mins = 0 + (no.length + st.value.length) % 5;
      he_dialog('正晚点查询', [st.value + (no ? ' ' + no + ' 次' : ''), mins === 0 ? '预计正点到达' : '预计晚点 ' + mins + ' 分钟（演示数据）', '数据来源：课程演示库，仅供参考。']);
    } else if (kind === 'checkin') {
      var d = he_qs('#check_in'), t = he_qs('#train_num'), sel = he_qs('#ticketEntranceSel');
      if (!he_need(d, '请选择乘车日期')) return;
      if (!he_need(t, '请输入车次')) return;
      if (sel && sel.textContent.indexOf('请选择') >= 0) { he_toast('请选择乘车站'); return; }
      var gate = (t.value.length + Number(d.value.slice(-2))) % 20 + 1;
      he_dialog('检票口查询', [d.value + ' ' + t.value.trim().toUpperCase() + ' 次', '检票口：' + gate + 'A／' + gate + 'B（演示数据）']);
    } else if (kind === 'sale') {
      var sd = he_qs('#sale_time'), ss = he_qs('#start_sellText');
      if (!he_need(sd, '请选择起售日期')) return;
      if (!he_need(ss, '请输入起售车站')) return;
      he_dialog('起售时间查询', [sd.value + ' ' + ss.value, '起售时间：15:00（演示数据），请以12306公布为准。']);
    } else {
      var city = he_qs('#destinationText');
      if (!he_need(city, '请输入目的地')) return;
      he_dialog('天气查询', [city.value, '晴转多云 12℃～21℃ 微风（演示数据）']);
    }
  }

  /* ============ 头部搜索 ============ */
  function he_initHeaderSearch() {
    var input = he_qs('#search-input'), down = he_qs('.search-down'), list = he_qs('.search-down-list');
    if (!input || !down || !list) return;
    function he_render(q) {
      var tips = (he_D.searchTips || []).filter(function (t) { return !q || t.text.indexOf(q) >= 0; });
      if (!tips.length) { down.style.display = 'none'; return; }
      list.innerHTML = tips.map(function (t) { return '<li data-text="' + he_esc(t.text) + '"><span>' + he_esc(t.text) + '</span></li>'; }).join('');
      down.style.display = 'block';
      he_qsa('li', list).forEach(function (li) {
        li.addEventListener('mousedown', function (e) { e.preventDefault(); input.value = li.getAttribute('data-text'); down.style.display = 'none'; });
      });
    }
    input.addEventListener('focus', function () { he_render(input.value.trim()); });
    input.addEventListener('input', function () { he_render(input.value.trim()); });
    input.addEventListener('blur', function () { setTimeout(function () { down.style.display = 'none'; }, 160); });
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); he_doSearch(); } });
    var btn = he_qs('.search-btn');
    if (btn) btn.addEventListener('click', he_doSearch);
    function he_doSearch() {
      var q = input.value.trim();
      if (!q) { he_toast('请输入车次或车站名称'); return; }
      he_openList({ q: q });
    }
  }

  /* ============ 公告 / 新闻 ============ */
  function he_renderNews(rows) {
    var ul = he_qs('.news-index-list.state');
    if (!ul) return;
    var items = (rows || []).map(function (n) {
      return { id: n.he_id || n.id, title: n.he_title || n.title, date: n.he_date || n.date || '' };
    });
    if (!items.length) items = he_D.news || [];
    ul.innerHTML = items.slice(0, 8).map(function (n) {
      return '<li><a href="/notice.html?id=' + encodeURIComponent(n.id || '') + '" class="news-tit" title="' + he_esc(n.title) + '">' + he_esc(n.title) + '</a>' +
        (n.date ? '<span class="news-time">' + he_esc(String(n.date).slice(0, 10)) + '</span>' : '') + '</li>';
    }).join('');
  }
  function he_loadNews() {
    he_renderNews(he_D.news);
    fetch('/api/notices').then(function (r) { return r.json(); }).then(function (res) {
      if (res.code === 0 && res.data && res.data.length) he_renderNews(res.data);
    }).catch(function () {});
  }

  function he_initNewsTabs() {
    var root = he_qs('.news-tab');
    if (!root) return;
    var tabs = he_qsa('.tab-hd li', root), panels = he_qsa('.tab-bd > .tab-item', root);
    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () {
        tabs.forEach(function (t, j) { t.classList.toggle('active', j === i); });
        panels.forEach(function (p, j) { p.style.display = j === i ? 'block' : 'none'; });
      });
    });
  }

  /* ============ 滚动 / 悬浮菜单 ============ */
  function he_initFloating() {
    var top = he_qs('.js-gotop'), box = he_qs('.fixed-right'), he_close = he_qs('#close-right');
    if (top) {
      function he_onScroll() { top.classList.toggle('show', (window.pageYOffset || document.documentElement.scrollTop) > 400); }
      window.addEventListener('scroll', he_onScroll); he_onScroll();
      top.addEventListener('click', function (e) { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); });
    }
    if (he_close && box) he_close.addEventListener('click', function (e) { e.preventDefault(); box.style.display = 'none'; });
    var gong = he_qs('.goGonggao');
    if (gong) gong.addEventListener('click', function () {
      var news = he_qs('.news-tab');
      if (news) window.scrollTo({ top: news.offsetTop - 80, behavior: 'smooth' });
    });
  }

  function he_init() {
    var loading = document.getElementById('page-loading');
    if (loading) loading.style.display = 'none';
    he_initRouting();
    he_initLoginState();
    he_initToolbar();
    he_initCarousel();
    he_initSideMenu();
    he_initTabSets();
    he_initCheckbox();
    he_initDatePickers();
    var tomorrow = he_fmtDate(new Date(he_today.getTime() + he_DAY));
    ['train_date', 'go_date', 'serial_date'].forEach(function (id) {
      var input = document.getElementById(id);
      if (input && !input.value) input.value = tomorrow;
    });
    he_initStations();
    he_swapPair('danChange'); he_swapPair('returnChange'); he_swapPair('serialChange');
    he_initSearch();
    he_initHeaderSearch();
    he_loadNews();
    he_initNewsTabs();
    he_initFloating();
    he_renderHistory();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', he_init);
  else he_init();
})();
