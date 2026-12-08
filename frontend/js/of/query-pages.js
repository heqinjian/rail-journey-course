/* 何秦剑 | 24001010418 | 2026-12-07 | Doubao */
'use strict';
/* 信息查询栏目复刻：query.html?type=sale|jiaotong|phone|status|checkin
   官方来源：
   - 起售时间  /index/view/infos/sale_time.html
   - 交通查询  /index/view/infos/jiaotong.html
   - 客服电话  /index/view/infos/service_number.html
   - 列车状态  /index/view/infos/train-query-status.html
   - 检票口    /index/view/infos/ticket_check.html
   本地后端查询结果渲染逻辑保留；页面框架、面包屑、表单排布、名录样式按官方版式。 */
(function () {
  const he_of = window.he_of = window.he_of || {};
  const L = window.he_lib || {};
  L.el = L.el || function (he_sel, he_root) { return (he_root || document).querySelector(he_sel); };
  L.esc = L.esc || function (he_s) { return String(he_s == null ? '' : he_s).replace(/[&<>"']/g, function (he_c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[he_c]; }); };
  L.today = L.today || function () { const he_d = new Date(); return he_d.getFullYear() + '-' + String(he_d.getMonth() + 1).padStart(2, '0') + '-' + String(he_d.getDate()).padStart(2, '0'); };

  /* 官网各子页标题与面包屑（按官方 text.txt 实测） */
  const he_META = {
    sale: { title: '起售时间', crumb: ['信息查询', '常用查询', '起售时间'] },
    jiaotong: { title: '交通查询', crumb: ['信息查询', '交通查询'] },
    phone: { title: '客服电话', crumb: ['信息查询', '常用查询', '客服电话'] },
    status: { title: '列车状态', crumb: ['信息查询', '列车状态'] },
    checkin: { title: '检票口', crumb: ['信息查询', '常用查询', '检票口'] }
  };

  /* 客服电话名录：官方 service_number.html 18 个铁路局客服中心 + 3 个邮箱 */
  const he_PHONES = [
    ['哈尔滨铁路客户服务中心', '0451-12306'], ['沈阳铁路客户服务中心', '024-12306'], ['北京铁路客户服务中心', '010-12306'],
    ['太原铁路客户服务中心', '0351-12306'], ['呼和浩特铁路客户服务中心', '0471-12306'], ['郑州铁路客户服务中心', '0371-12306'],
    ['武汉铁路客户服务中心', '027-12306'], ['西安铁路客户服务中心', '029-12306'], ['济南铁路客户服务中心', '0531-12306'],
    ['上海铁路客户服务中心', '021-12306'], ['南昌铁路客户服务中心', '0791-12306'], ['广州铁路客户服务中心', '020-12306'],
    ['南宁铁路客户服务中心', '0771-12306'], ['成都铁路客户服务中心', '028-12306'], ['昆明铁路客户服务中心', '0871-12306'],
    ['兰州铁路客户服务中心', '0931-12306'], ['乌鲁木齐铁路客户服务中心', '0991-12306'], ['西宁铁路客户服务中心', '0971-12306']
  ];
  const he_MAILS = [['客运：', 'kyfw@12306.cn'], ['货运：', 'hyfw@12306.cn'], ['行包：', 'xbfw@12306.cn']];

  function he_crumbHTML(he_parts) {
    const he_segs = he_parts.map((he_part, he_i) => {
      const he_sep = he_i ? '<span class="sep">&gt;</span>' : '';
      return he_sep + `<span>${L.esc(he_part)}</span>`;
    }).join('');
    return `<div class="he_qCrumb">当前位置：${he_segs}</div>`;
  }

  /* 起售时间表单 */
  function he_saleForm() {
    return `<div class="he_qPanel">
      <div class="he_qPanelHead">起售时间</div>
      <div class="he_qSearch">
        <ul class="he_qSearchList">
          <li><div class="he_qField"><label class="he_qLabel" for="he_qSaleDate"><span class="required">*</span>起售日期</label><input id="he_qSaleDate" class="he_qInput" type="date" value="${L.today()}"></div></li>
          <li><div class="he_qField"><label class="he_qLabel" for="he_qSaleStation"><span class="required">*</span>起售车站</label><input id="he_qSaleStation" class="he_qInput" placeholder="简拼/全拼/汉字" autocomplete="off"></div></li>
          <li><button type="button" class="he_qBtn" id="he_qSaleQuery">查询</button></li>
        </ul>
      </div>
      <div class="he_qDivider"></div>
      <div class="he_qResult" id="he_qSaleResult"></div>
    </div>`;
  }

  /* 列车状态表单（官网四要素：日期/出发地/目的地/车次） */
  function he_statusForm() {
    return `<div class="he_qPanel">
      <div class="he_qFormBox">
        <ul class="he_qSearchList">
          <li><div class="he_qField"><label class="he_qLabel" for="he_qStDate"><span class="required">*</span>日期</label><input id="he_qStDate" class="he_qInput" type="date" value="${L.today()}"></div></li>
          <li><div class="he_qField"><label class="he_qLabel" for="he_qStFrom"><span class="required">*</span>出发地</label><input id="he_qStFrom" class="he_qInput" placeholder="简拼/全拼/汉字" autocomplete="off"></div></li>
          <li><div class="he_qField"><label class="he_qLabel" for="he_qStTo"><span class="required">*</span>目的地</label><input id="he_qStTo" class="he_qInput" placeholder="简拼/全拼/汉字" autocomplete="off"></div></li>
          <li><div class="he_qField"><label class="he_qLabel" for="he_qStTrain"><span class="required">*</span>车次</label><input id="he_qStTrain" class="he_qInput" placeholder="请输入车次" autocomplete="off"></div></li>
          <li><button type="button" class="he_qBtn" id="he_qStQuery">查询</button></li>
        </ul>
      </div>
      <div class="he_qResult" id="he_qStResult"></div>
    </div>`;
  }

  /* 检票口表单（官网三要素：乘车日期/车次/乘车站） */
  function he_checkinForm() {
    return `<div class="he_qPanel">
      <div class="he_qFormBox">
        <ul class="he_qSearchList">
          <li><div class="he_qField"><label class="he_qLabel" for="he_qCiDate"><span class="required">*</span>乘车日期</label><input id="he_qCiDate" class="he_qInput" type="date" value="${L.today()}"></div></li>
          <li><div class="he_qField"><label class="he_qLabel" for="he_qCiTrain"><span class="required">*</span>车次</label><input id="he_qCiTrain" class="he_qInput" placeholder="请输入车次" autocomplete="off"></div></li>
          <li><div class="he_qField"><label class="he_qLabel" for="he_qCiStation"><span class="required">*</span>乘车站</label><input id="he_qCiStation" class="he_qInput" placeholder="请选择车站" autocomplete="off"></div></li>
          <li><button type="button" class="he_qBtn" id="he_qCiQuery">查询</button></li>
        </ul>
      </div>
      <div class="he_qResult" id="he_qCiResult"></div>
    </div>`;
  }

  /* 交通查询（官网高德地图 + 左上路线浮层；本地以示意地图占位，路线表单复刻官方） */
  function he_jiaotongPanel() {
    return `<div class="he_qMapPanel">
      <div class="he_qMapCanvas" aria-hidden="true"></div>
      <div class="he_qMapCopyright">© 2026 AutoNavi - GS(2023)4677号（课程演示示意地图）</div>
      <div class="he_qRouteBox">
        <ul class="he_qRouteTabs">
          <li class="active"><a href="javascript:;">公交</a></li>
          <li><a href="javascript:;">驾车</a></li>
          <li><a href="javascript:;">步行</a></li>
        </ul>
        <div class="he_qRouteBody">
          <div class="he_qRouteItem"><label for="he_qRStart">出发地</label><input id="he_qRStart" class="he_qInput" placeholder="输入出发地"></div>
          <div class="he_qRouteItem"><label for="he_qREnd">目的地</label><input id="he_qREnd" class="he_qInput" placeholder="输入目的地"></div>
          <div class="he_qRouteItem"><span class="he_qRouteSwap">⇅</span></div>
          <button type="button" class="he_qRouteBtn" id="he_qRouteQuery">查询路线</button>
          <div class="he_qRouteFilter"><span>速度快</span><span>换乘少</span><span>步行少</span><span>无地铁</span></div>
        </div>
      </div>
    </div>`;
  }

  /* 客服电话名录 */
  function he_phonePanel() {
    const he_cards = he_PHONES.map(([he_name, he_num]) =>
      `<div class="he_qPhoneCard"><h3>${L.esc(he_name)}</h3><div class="he_qPhoneLine"><i>☎</i>${L.esc(he_num)}</div></div>`).join('');
    const he_mailCard = `<div class="he_qPhoneCard"><h3>铁路客户邮箱</h3>${he_MAILS.map(([he_label, he_mail]) =>
      `<div class="he_qPhoneLine"><i>✉</i>${he_label}${L.esc(he_mail)}</div>`).join('')}</div>`;
    return `<div class="he_qPanel">
      <h2 class="he_qPhoneTitle">客户服务中心客服电话</h2>
      <div class="he_qPhoneGrid">${he_cards}${he_mailCard}</div>
    </div>`;
  }

  /* ===== 本地演示结果（沿用 app.js 原 he_runQuery 的演示口径，不接加密接口） ===== */
  function he_demoSale(he_station) {
    const he_times = ['08:00', '10:00', '12:30', '15:00', '16:30'];
    const he_time = he_times[(he_station || '').length % he_times.length];
    return `<section class="he_qResultCard"><h3>起售时间查询结果</h3>
      <table class="he_qKv"><tr><td>车站</td><td>${L.esc(he_station || '—')}</td></tr><tr><td>起售日期</td><td>${L.esc(L.today())}</td></tr><tr><td>起售时间</td><td>${L.esc(he_time)}</td></tr></table>
      <p class="he_qNote">不同车站起售时间不同，本结果为课程演示；准确信息以车站公告为准。</p></section>`;
  }

  function he_demoCheckin(he_station, he_train) {
    const he_gate = 1 + ((he_train || '').length + (he_station || '').length) % 20;
    return `<section class="he_qResultCard"><h3>检票口查询结果</h3>
      <table class="he_qKv"><tr><td>车站</td><td>${L.esc(he_station || '—')}</td></tr><tr><td>车次</td><td>${L.esc((he_train || '').toUpperCase())}</td></tr><tr><td>乘车日期</td><td>${L.esc(L.today())}</td></tr><tr><td>检票口</td><td><b style="color:#f60">${he_gate}A / ${he_gate}B</b></td></tr><tr><td>检票时间</td><td>开车前 15 分钟停止检票</td></tr></table>
      <p class="he_qNote">检票口为课程演示数据，请以车站大屏为准。</p></section>`;
  }

  function he_demoStatus(he_train) {
    return `<section class="he_qResultCard"><h3>${L.esc((he_train || '').toUpperCase())} 列车状态</h3>
      <table class="he_qKv"><tr><td>当前状态</td><td><span style="color:#3b99fc">正点运行</span></td></tr><tr><td>最近更新</td><td>${L.today()} · 课程演示</td></tr></table>
      <p class="he_qNote">列车状态为课程演示，准确信息以 12306 官方查询为准。</p></section>`;
  }

  function he_renderQuery(he_root) {
    const he_type = he_of.type || 'sale';
    const he_meta = he_META[he_type] || he_META.sale;
    document.title = he_meta.title + ' - 中国铁路12306';
    he_root.innerHTML = `<div class="he_qWrap">${he_crumbHTML(he_meta.crumb)}<div id="he_qBody"></div></div>`;
    const he_body = L.el('#he_qBody', he_root);

    if (he_type === 'phone') { he_body.innerHTML = he_phonePanel(); return; }
    if (he_type === 'jiaotong') { he_body.innerHTML = he_jiaotongPanel(); return; }
    if (he_type === 'sale') {
      he_body.innerHTML = he_saleForm();
      L.el('#he_qSaleQuery').addEventListener('click', () => {
        L.el('#he_qSaleResult').innerHTML = he_demoSale(L.el('#he_qSaleStation').value.trim());
      });
      return;
    }
    if (he_type === 'checkin') {
      he_body.innerHTML = he_checkinForm();
      L.el('#he_qCiQuery').addEventListener('click', () => {
        he_body.querySelectorAll('.he_qResultMsg, .he_qResultCard').forEach(n => n.remove());
        L.el('#he_qCiResult').innerHTML = he_demoCheckin(L.el('#he_qCiStation').value.trim(), L.el('#he_qCiTrain').value.trim());
      });
      return;
    }
    /* status */
    he_body.innerHTML = he_statusForm();
    L.el('#he_qStQuery').addEventListener('click', () => {
      L.el('#he_qStResult').innerHTML = he_demoStatus(L.el('#he_qStTrain').value.trim());
    });
  }

  /* 对外入口：app.js 按 page + type 取 he_of['query-status'] 等；
     其余 type（时刻表、公布票价、代售点、天气、正晚点）不注册，交回 app.js 的原有渲染 */
  Object.keys(he_META).forEach(he_key => {
    he_of['query-' + he_key] = function (he_root) { he_of.type = he_key; he_renderQuery(he_root); };
  });
})();
