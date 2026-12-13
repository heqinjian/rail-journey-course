/* 何秦剑 | 24001010418 | 2026-12-07 | Doubao */
'use strict';
/* 餐饮·特产：复刻 exservice.12306.cn/excater/index.html 的横幅检索与餐食购物车 */
(function () {
  const he_of = window.he_of = window.he_of || {};

  he_of['dining'] = function (he_root) {
    const L = window.he_lib;
    document.title = '餐饮·特产 - 中国铁路12306网站';

    const he_groups = [
      {
        he_shop: '列车餐车 · 车上热链配送',
        he_items: [
          { id: 'yc01', name: '宫保鸡丁套餐', price: 19.00, img: '/images/food/rice-box.jpg', tag: '高铁热链', spec: '单人份 · 约350g' },
          { id: 'yc02', name: '湘味剁椒鸡套餐', price: 19.00, img: '/images/food/chicken-bowl.jpg', tag: '高铁热链', spec: '单人份 · 约350g' },
          { id: 'yc03', name: '红烧狮子头套餐', price: 29.00, img: '/images/food/shrimp-bowl.jpg', tag: '高铁热链', spec: '单人份 · 约380g' },
          { id: 'yc04', name: '港式叉烧肉套餐', price: 39.00, img: '/images/food/rice-box.jpg', tag: '高铁热链', spec: '单人份 · 约380g' },
          { id: 'yc05', name: '梅菜扣肉套餐', price: 45.00, img: '/images/food/chicken-bowl.jpg', tag: '高铁热链', spec: '单人份 · 约400g' },
          { id: 'yc06', name: '土豆牛腩套餐', price: 45.00, img: '/images/food/shrimp-bowl.jpg', tag: '高铁热链', spec: '单人份 · 约400g' }
        ]
      },
      {
        he_shop: '地方特产 · 到站配送',
        he_items: [
          { id: 'tc01', name: '周黑鸭卤味礼包', price: 32.80, img: '/images/food/gift-box.jpg', tag: '湖北特产', spec: '鸭脖·鸭翅·鸭锁骨组合装' },
          { id: 'tc02', name: '德州五香扒鸡', price: 35.90, img: '/images/food/gift-box.jpg', tag: '山东特产', spec: '真空袋装 · 约500g' }
        ]
      }
    ];

    const he_flat = () => he_groups.flatMap(he_g => he_g.he_items);
    let he_cart = [];

    const he_money = he_num => '¥' + Number(he_num).toFixed(2);

    const he_add = he_id => {
      const he_item = he_flat().find(he_p => he_p.id === he_id);
      if (!he_item) return;
      const he_row = he_cart.find(he_c => he_c.id === he_id);
      if (he_row) { he_row.qty += 1; } else { he_cart.push({ ...he_item, qty: 1 }); }
      he_renderCart();
      L.toast('已加入购物车');
    };

    const he_step = (he_id, he_delta) => {
      const he_row = he_cart.find(he_c => he_c.id === he_id);
      if (!he_row) return;
      he_row.qty += he_delta;
      if (he_row.qty <= 0) he_cart = he_cart.filter(he_c => he_c.id !== he_id);
      he_renderCart();
    };

    const he_renderCart = () => {
      const he_cartBox = L.el('#he_dingCart', he_root);
      if (!he_cartBox) return;
      const he_total = he_cart.reduce((he_sum, he_c) => he_sum + he_c.price * he_c.qty, 0);
      if (!he_cart.length) {
        he_cartBox.innerHTML = `<div class="he_ofDingCartTit">已选餐食</div>
          <div class="he_ofDingCartEmpty">暂无已选餐食</div>
          <div class="he_ofDingCartFoot">
            <div class="he_ofDingTotal">合计：<b>${he_money(0)}</b></div>
            <button type="button" class="he_ofDingSubmit" disabled>去结算</button>
          </div>`;
        return;
      }
      he_cartBox.innerHTML = `<div class="he_ofDingCartTit">已选餐食</div>
        <div class="he_ofDingCartList">
          ${he_cart.map(he_c => `<div class="he_ofDingCartRow">
            <div class="he_ofDingCartName" title="${L.esc(he_c.name)}">${L.esc(he_c.name)}</div>
            <div class="he_ofDingCartPrice">${he_money(he_c.price)}</div>
            <div class="he_ofDingStepper">
              <button type="button" data-step="-1" data-id="${he_c.id}" aria-label="减少数量">-</button>
              <span>${he_c.qty}</span>
              <button type="button" data-step="1" data-id="${he_c.id}" aria-label="增加数量">+</button>
            </div>
            <div class="he_ofDingCartSub">${he_money(he_c.price * he_c.qty)}</div>
          </div>`).join('')}
        </div>
        <div class="he_ofDingCartFoot">
          <div class="he_ofDingTotal">合计：<b>${he_money(he_total)}</b></div>
          <button type="button" class="he_ofDingSubmit" id="he_dingCheckout">去结算</button>
        </div>`;

      L.all('[data-step]', he_cartBox).forEach(he_btn => {
        he_btn.onclick = () => he_step(he_btn.dataset.id, Number(he_btn.dataset.step));
      });
      const he_checkout = L.el('#he_dingCheckout', he_cartBox);
      if (he_checkout) he_checkout.onclick = he_checkoutGo;
    };

    const he_checkoutGo = async () => {
      if (!he_cart.length) return L.toast('请先选择餐食');
      if (!L.saved('user', '')) {
        location.href = '/login.html?next=' + encodeURIComponent('/dining.html');
        return;
      }
      const he_date = L.el('#he_dingDate', he_root).value;
      const he_train = L.el('#he_dingTrain', he_root).value.trim();
      const he_from = L.el('#he_dingFrom', he_root).value.trim();
      const he_to = L.el('#he_dingTo', he_root).value.trim();
      if (!/^[GDC]\d{1,4}$/i.test(he_train)) return L.toast('请填写正确的车次号，例如 G1');
      if (!he_from || !he_to) return L.toast('请填写乘车站与到达站');
      const he_payload = {
        date: he_date,
        train: he_train,
        from: he_from,
        to: he_to,
        items: he_cart.map(he_c => ({ id: he_c.id, name: he_c.name, price: he_c.price, qty: he_c.qty })),
        total: he_cart.reduce((he_sum, he_c) => he_sum + he_c.price * he_c.qty, 0)
      };
      try {
        const he_data = await L.api('/dining/orders', 'POST', he_payload);
        he_dialogOk(he_data);
      } catch (he_err) {
        L.toast((he_err && he_err.message) || '下单失败，请稍后重试');
      }
    };

    const he_dialogOk = he_data => {
      L.dialog('预订成功', [
        '订单号：' + (he_data && he_data.id ? 'D' + he_data.id : '已生成'),
        '餐食 ' + (he_data?.count || 0) + ' 份，合计 ' + he_money(he_data?.total || 0) + ' 元。',
        '餐食将在乘车当日配送至座位，本次为课程演示订单，不产生实际支付。'
      ], () => { he_cart = []; he_renderCart(); });
    };

    he_root.innerHTML = `
      <div class="he_ofDing">
        <div class="he_ofDingBanner">
          <form class="he_ofDingSearch" id="he_dingForm" novalidate>
            <div class="he_ofDingItem he_ofDingTime">
              <i class="he_ofDingIco"></i>
              <label class="he_ofDingLabel" for="he_dingDate">乘车日期</label>
              <input class="he_ofDingInp" type="date" id="he_dingDate" value="${L.today()}" min="${L.today()}">
            </div>
            <div class="he_ofDingItem">
              <label class="he_ofDingLabel" for="he_dingTrain">车次</label>
              <input class="he_ofDingInp" id="he_dingTrain" maxlength="5" style="text-transform:uppercase" autocomplete="off">
            </div>
            <div class="he_ofDingItem">
              <label class="he_ofDingLabel" for="he_dingFrom">乘车站</label>
              <input class="he_ofDingInp" id="he_dingFrom" autocomplete="off">
            </div>
            <div class="he_ofDingItem">
              <label class="he_ofDingLabel" for="he_dingTo">到达站</label>
              <input class="he_ofDingInp" id="he_dingTo" autocomplete="off">
            </div>
            <div class="he_ofDingBtn"><button type="submit">搜索</button></div>
          </form>
        </div>
        <div class="he_ofDingMain" id="he_dingMain" hidden>
          <div class="he_ofDingGroups" id="he_dingGroups"></div>
          <aside class="he_ofDingCart" id="he_dingCart"></aside>
        </div>
      </div>`;

    const he_groupsBox = L.el('#he_dingGroups', he_root);
    he_groupsBox.innerHTML = he_groups.map(he_g => `
      <div class="he_ofDingGroup">
        <div class="he_ofDingShop">${L.esc(he_g.he_shop)}</div>
        <div class="he_ofDingGrid">
          ${he_g.he_items.map(he_p => `
            <div class="he_ofDingCard">
              <div class="he_ofDingPic"><img src="${he_p.img}" alt="${L.esc(he_p.name)}"></div>
              <div class="he_ofDingInfo">
                <div class="he_ofDingName">${L.esc(he_p.name)}</div>
                <div class="he_ofDingMeta">
                  <span class="he_ofDingTag">${L.esc(he_p.tag)}</span>
                  <span class="he_ofDingSpec">${L.esc(he_p.spec)}</span>
                </div>
                <div class="he_ofDingFoot">
                  <span class="he_ofDingPrice">${he_money(he_p.price)}</span>
                  <button type="button" class="he_ofDingAdd" data-add="${he_p.id}">加入购物车</button>
                </div>
              </div>
            </div>`).join('')}
        </div>
      </div>`).join('');

    L.all('[data-add]', he_root).forEach(he_btn => {
      he_btn.onclick = () => he_add(he_btn.dataset.add);
    });

    const he_form = L.el('#he_dingForm', he_root);
    he_form.onsubmit = he_event => {
      he_event.preventDefault();
      const he_date = L.el('#he_dingDate', he_root).value;
      const he_train = L.el('#he_dingTrain', he_root).value.trim();
      if (!he_date || he_date < L.today()) return L.toast('乘车日期不能早于今天');
      if (!he_train) return L.toast('请输入车次');
      const he_main = L.el('#he_dingMain', he_root);
      he_main.hidden = false;
      he_renderCart();
      he_main.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    he_renderCart();
  };
})();
