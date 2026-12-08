/* 何秦剑 | 24001010418 | 2026-12-07 | Doubao */
'use strict';
/* 车票 · 计次·定期票
   说明：官网该模块（kyfw.12306.cn/otn/view/commutation_index.html）需登录访问，未取得官方页面 DOM；
   本页依据公开产品说明（mobile.12306.cn 京沪高铁计次票产品说明）与国铁集团 2026-11-09 公开报道重建：
   产品档位、有效期、购买/使用规则来自上述公开材料；折扣系数、席别（商务座）与参考价格为课程演示测算。
   面包屑「车票」对应官网顶部导航一级栏目，「计次·定期票」为国铁报道中使用的官方模块名称，非官方页面 DOM 实测。 */
(function () {
  const he_of = window.he_of = window.he_of || {};

  /* 产品档位：档位与有效期来自官方公开说明；折扣系数与参考价格为课程演示测算 */
  const he_products = [
    { group: '计次票', trips: 10, days: 90, discount: 0.92 },
    { group: '计次票', trips: 20, days: 90, discount: 0.88 },
    { group: '定期票', trips: 10, days: 30, discount: 0.95 },
    { group: '定期票', trips: 15, days: 30, discount: 0.93 },
    { group: '定期票', trips: 20, days: 30, discount: 0.91 },
    { group: '定期票', trips: 25, days: 30, discount: 0.89 },
    { group: '定期票', trips: 30, days: 30, discount: 0.87 },
    { group: '定期票', trips: 35, days: 30, discount: 0.86 },
    { group: '定期票', trips: 40, days: 30, discount: 0.85 },
    { group: '定期票', trips: 45, days: 30, discount: 0.84 },
    { group: '定期票', trips: 50, days: 30, discount: 0.83 },
    { group: '定期票', trips: 55, days: 30, discount: 0.82 },
    { group: '定期票', trips: 60, days: 30, discount: 0.81 }
  ];
  const he_seats = ['二等座', '一等座', '商务座'];
  const he_seatMult = { '二等座': 1, '一等座': 1.62, '商务座': 3.05 };
  const he_rules = [
    '本产品实名购买使用，仅向已通过身份信息核验的12306注册用户开放，注册用户可为本人和本人账户下已通过身份信息核验的乘车人购买。',
    '购买时，同一乘车人最多只能同时购买两个相同发到站的产品，但可以同时购买多个不同发到站的产品。',
    '产品仅限乘车人本人使用，不能转让或共用；仅限在购买时指定的发到站使用，预约或乘坐购买时指定的席别，不得在中途站上下车或越站使用，不得跨席别使用。',
    '产品可通过席位预约和直接刷证两种方式使用；预约席位时，每个产品最多可预约10个待使用席位，行程变更应于开车前取消所预约的席位，不收取费用。',
    '购买产品后，需在30天内（含当天）启用乘车，30天内未乘车的，产品自动失效并全额退款；有效期从首次乘车之日起计算。',
    '产品一经启用乘车，票款不予退还；未启用乘车的，由购买人通过原购买渠道申请退款，退款通过原支付方式全额退还。',
    '乘车人持购买产品时所使用的有效身份证件原件进站检票乘车，产品可预约的席位与12306可售车票一致。'
  ];

  he_of.commuter = function (he_root) {
    const L = window.he_lib;
    document.title = '计次·定期票 - 中国铁路12306';
    const he_state = {
      from: L.params.get('from') || '北京南',
      to: L.params.get('to') || '上海虹桥',
      seat: he_seats.includes(L.params.get('seat')) ? L.params.get('seat') : '二等座',
      baseFare: 553,
      loaded: false
    };

    const he_fareOf = (he_product) => Math.round(he_state.baseFare * he_seatMult[he_state.seat] * he_product.trips * he_product.discount);
    const he_discountText = (he_product) => `约 ${(he_product.discount * 10).toFixed(1)} 折 · 按同席别单程票价统算`;

    const he_card = (he_product, he_index) => {
      const he_price = he_fareOf(he_product);
      return `<article class="he_commuterCard">
        <div class="he_commuterName">${he_product.trips}次${he_product.group}</div>
        <div class="he_commuterMeta">
          <span>席别 <b>${L.esc(he_state.seat)}</b></span>
          <span>使用次数 <b>${he_product.trips} 次</b></span>
          <span>有效期 <b>${he_product.days} 日</b></span>
          <span>折扣 <b>${he_discountText(he_product)}</b></span>
        </div>
        <div class="he_commuterPrice">¥${he_price}<small> 起 / 份</small></div>
        <button type="button" class="he_button he_commuterBuy" data-product="${he_index}">立即购买</button>
      </article>`;
    };

    const he_renderCards = () => {
      const he_groups = ['计次票', '定期票'].map(he_group => {
        const he_items = he_products.map((he_product, he_index) => ({ he_product, he_index })).filter(he_item => he_item.he_product.group === he_group);
        return `<section class="he_commuterGroup">
          <h3 class="he_commuterGroupTit">${he_group}<small>${he_group === '计次票' ? '90 日内按指定次数乘坐指定区间列车' : '30 日内按指定次数乘坐指定区间列车'}</small></h3>
          <div class="he_commuterGrid">${he_items.map(({ he_product, he_index }) => he_card(he_product, he_index)).join('')}</div>
        </section>`;
      }).join('');
      const he_box = L.el('#he_commuterProducts', he_root);
      if (he_box) he_box.innerHTML = he_groups;
      L.all('[data-product]', he_root).forEach(he_button => {
        he_button.onclick = () => {
          if (!L.saved('user', '')) {
            location.href = '/login.html?next=' + encodeURIComponent('/commuter.html');
            return;
          }
          const he_product = he_products[Number(he_button.dataset.product)];
          L.dialog('购买产品（课程演示）', [
            `${he_product.trips}次${he_product.group} · ${he_state.seat}`,
            `区间：${L.esc(he_state.from)} → ${L.esc(he_state.to)}`,
            `有效期：${he_product.days} 日 · 共 ${he_product.trips} 次`,
            `参考价格：¥${he_fareOf(he_product)}（演示测算，以12306实际发售价格为准）`
          ]);
        };
      });
    };

    he_root.innerHTML = `
<div class="he_ofWrap"><div class="he_ofCrumb">当前位置： <a href="/list.html">车票</a> &gt; <a href="javascript:;">计次·定期票</a></div></div>
<div class="he_commuterWrap">
  <section class="he_commuterQuery">
    <form id="he_commuterForm" class="he_fields">
      <label><span>出发站</span><input name="from" list="he_commuterFromHints" value="${L.esc(he_state.from)}" required autocomplete="off"></label>
      <button type="button" class="he_commuterSwap" id="he_commuterSwap" aria-label="交换出发站和到达站">⇄</button>
      <label><span>到达站</span><input name="to" list="he_commuterToHints" value="${L.esc(he_state.to)}" required autocomplete="off"></label>
      <label><span>席别</span><select name="seat">${he_seats.map(he_seat => `<option value="${he_seat}" ${he_seat === he_state.seat ? 'selected' : ''}>${he_seat}</option>`).join('')}</select></label>
      <button type="submit" class="he_button">查 询</button>
    </form>
    ${L.feedback}
    <datalist id="he_commuterFromHints"></datalist>
    <datalist id="he_commuterToHints"></datalist>
    <p class="he_commuterTip" id="he_commuterTip">课程演示：选择固定通勤区间与席别后，下方产品参考价格按该区间同席别单程票价联动测算，非官方发售价格。</p>
  </section>
  <div id="he_commuterProducts"></div>
  <section class="he_commuterRules">
    <h2>购买须知</h2>
    <ul>${he_rules.map(he_rule => `<li>${L.esc(he_rule)}</li>`).join('')}</ul>
    <p class="he_commuterSrc">重建说明：官网该模块需登录访问，未取得官方页面 DOM；以下规则依据铁路12306计次票产品说明（mobile.12306.cn）及中国国家铁路集团有限公司公开报道（2026-11-09）整理。产品档位：计次票 10 次/90 日、20 次/90 日；定期票 10、15、20、25、30、35、40、45、50、55、60 次/30 日。页面折扣系数、商务座席别与参考价格为课程演示测算，具体折扣、席别与价格以12306实际发售为准。</p>
  </section>
</div>`;

    /* 站名候选：本地词库 + 后端车站库 */
    let he_choices = window.he_stations || [];
    const he_populate = (he_field, he_id) => {
      const he_keyword = he_field.value.trim().toLowerCase();
      L.el(he_id, he_root).innerHTML = he_choices.filter(he_station => !he_keyword || he_station.some(he_name => he_name.includes(he_keyword)))
        .slice(0, 12).map(he_station => `<option value="${L.esc(he_station[0])}"></option>`).join('');
    };
    const he_formEl = L.el('#he_commuterForm', he_root);
    for (const [he_name, he_id] of [['from', '#he_commuterFromHints'], ['to', '#he_commuterToHints']]) {
      const he_field = he_formEl.elements[he_name];
      const he_update = () => he_populate(he_field, he_id);
      he_field.addEventListener('input', he_update);
      he_field.addEventListener('focus', he_update);
      he_update();
    }
    L.el('#he_commuterSwap', he_root).onclick = () => {
      [he_formEl.elements.from.value, he_formEl.elements.to.value] = [he_formEl.elements.to.value, he_formEl.elements.from.value];
    };
    he_formEl.elements.seat.onchange = () => {
      he_state.seat = he_formEl.elements.seat.value;
      he_renderCards();
    };

    const he_query = async (he_data) => {
      he_state.from = he_data.from.trim();
      he_state.to = he_data.to.trim();
      he_state.seat = he_data.seat;
      if (he_state.from === he_state.to) throw Error('出发站和到达站不能相同');
      const he_tip = L.el('#he_commuterTip', he_root);
      he_tip.textContent = '正在查询该区间车次票价…';
      try {
        const he_result = await L.api('/trains?' + new URLSearchParams({ from: he_state.from, to: he_state.to }));
        if (he_result.list.length) {
          he_state.baseFare = Math.min(...he_result.list.map(he_train => Number(he_train.he_price)));
          he_state.loaded = true;
          he_tip.textContent = `课程演示：已按 ${L.esc(he_state.from)} → ${L.esc(he_state.to)} 区间 ${he_state.seat} 单程票价测算产品参考价格，实际可售区间、席别与价格以12306发售为准。`;
        } else {
          he_state.loaded = false;
          he_tip.textContent = '该区间暂未查询到车次，产品价格按演示基准票价测算，实际以12306可售车次为准。';
        }
      } catch {
        he_state.loaded = false;
        he_tip.textContent = '车次票价查询失败，产品价格按演示基准票价测算。';
      }
      he_renderCards();
    };

    L.form('#he_commuterForm', he_query);
    he_renderCards();
    /* 进入页面时按默认区间拉取一次基准票价 */
    he_query(Object.fromEntries(new FormData(he_formEl))).catch(he_error => {
      const he_tip = L.el('#he_commuterTip', he_root);
      if (he_tip) he_tip.textContent = he_error.message;
    });
  };
})();
