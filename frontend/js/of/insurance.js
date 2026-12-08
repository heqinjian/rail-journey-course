/* 何秦剑 | 24001010418 | 2026-12-07 | Doubao */
'use strict';
/* 铁路保险：按 12306 保险投保须知/常见问题与自保公司公开资料重建“我的保险” */
(function () {
  const he_of = window.he_of = window.he_of || {};

  he_of['info-insurance'] = function (he_root) {
    const L = window.he_lib;
    document.title = '铁路保险 - 中国铁路12306网站';

    const he_products = [
      {
        name: '乘意险·顺意',
        rows: [
          ['每份保费', '1元'],
          ['意外身故、伤残', '20万元'],
          ['意外医疗费用', '2万元（0元免赔，100%给付）'],
          ['急性病身故', '5万元（无等待期）'],
          ['意外伤害住院津贴', '50元/日，累计以180日为限'],
          ['个人第三者责任', '限额1万元（含人身伤亡和财产损失责任，每次事故财产损失责任限额100元，无免赔）']
        ]
      },
      {
        name: '乘意险·平安',
        rows: [
          ['每份保费', '3元'],
          ['意外身故、伤残', '50万元'],
          ['意外医疗费用', '5万元（0元免赔，100%给付）'],
          ['急性病身故', '15万元（无等待期）'],
          ['意外伤害住院津贴', '150元/日，累计以180日为限'],
          ['个人第三者责任', '限额3万元（含人身伤亡和财产损失责任，每次事故财产损失责任限额200元，无免赔）']
        ]
      },
      {
        name: '乘意险·行运',
        rows: [
          ['每份保费', '5元'],
          ['意外身故、伤残', '80万元'],
          ['意外医疗费用', '8万元（0元免赔，100%给付）'],
          ['急性病身故', '25万元（无等待期）'],
          ['意外伤害住院津贴', '200元/日，累计以180日为限'],
          ['个人第三者责任', '限额5万元（含人身伤亡和财产损失责任，每次事故财产损失责任限额300元，无免赔）']
        ]
      }
    ];

    const he_rows = he_products[0].rows.map(he_r => he_r[0]);
    const he_demo = [
      { policy: 'RC20261215000128', date: '2026-12-15', train: 'G87', insured: L.saved('name', '') || '乘车人', product: '乘意险·平安', premium: '3.00元', status: '保障中' },
      { policy: 'RC20261206000076', date: '2026-12-06', train: 'D7731', insured: L.saved('name', '') || '乘车人', product: '乘意险·顺意', premium: '1.00元', status: '已结束' }
    ];
    const he_policies = L.saved('insurancePolicies', []).length ? L.saved('insurancePolicies', []) : he_demo;
    const he_logged = Boolean(L.saved('user', ''));

    const he_tableBody = he_rows.map(he_row => `
      <tr>
        <td class="he_ofInsDim">${L.esc(he_row)}</td>
        ${he_products.map(he_p => {
          const he_cell = he_p.rows.find(he_r => he_r[0] === he_row);
          return `<td>${L.esc(he_cell[1])}</td>`;
        }).join('')}
      </tr>`).join('');

    const he_policyHead = ['保单号', '乘车日期', '车次', '被保险人', '保险产品', '保费', '状态', '操作'];
    const he_policyBody = he_policies.map(he_p => `
      <tr>
        <td>${L.esc(he_p.policy)}</td>
        <td>${L.esc(he_p.date)}</td>
        <td>${L.esc(he_p.train)}</td>
        <td>${L.esc(he_p.insured)}</td>
        <td>${L.esc(he_p.product)}</td>
        <td>${L.esc(he_p.premium)}</td>
        <td><span class="he_ofInsStatus ${he_p.status === '保障中' ? 'he_ofInsOn' : ''}">${L.esc(he_p.status)}</span></td>
        <td class="he_ofInsOps">
          <button type="button" class="he_ofInsLink" data-policy="${L.esc(he_p.policy)}">详情</button>
          ${he_p.status === '保障中' ? '<button type="button" class="he_ofInsLink" data-refund="' + L.esc(he_p.policy) + '">退保</button>' : ''}
        </td>
      </tr>`).join('');

    he_root.innerHTML = `
      <div class="he_ofWrap">
        <div class="he_ofCrumb">当前位置： <a href="/index.html">商旅服务</a> &gt; <a href="javascript:;">铁路保险</a></div>
      </div>
      <div class="he_ofArticle">
        <h3 class="he_ofArtTitle">铁路保险</h3>
        <div class="he_ofCont">
          <h3 class="he_ofSubTit">什么是铁路乘意险</h3>
          <p class="he_ofPara">铁路旅客人身意外伤害保险、铁路旅客个人第三者责任保险合称“铁路乘意险”，是由中国铁路财产保险自保有限公司经监管机构核准经营的，保障旅客在保险期间内持有效乘车凭证合法乘坐境内列车遭受意外伤害致使本人身故、伤残、治疗或住院的，因急性病致使本人身故的，或因疏忽或过失造成第三者人身伤亡和财产损失依法应承担经济赔偿责任的，铁路保险公司按照约定给付保险金的保险产品。</p>
          <h3 class="he_ofSubTit">自愿投保，实名制购买</h3>
          <p class="he_ofPara">旅客自愿购买，实名制投保，应持中华人民共和国二代居民身份证、港澳居民来往内地通行证、台湾居民来往大陆通行证、按规定可使用的有效护照购买铁路乘意险。每名旅客只可随火车票投保1份铁路乘意险，多投无效。</p>
          <h3 class="he_ofSubTit">与车票同行，按行程保障</h3>
          <p class="he_ofPara">铁路乘意险保险期间指被保险人按照保险单载明的乘车日期、列车车次和发到站，持有效乘车凭证合法乘坐列车期间。乘坐列车期间指被保险人持有效乘车凭证在发站通过实名制验证或者检票进站（以二者之中最先发生的为准）时起，至被保险人在到站通过检票出站时止，但不包括被保险人中途下车出站至重新进站的期间。办理改签、变更到站时，保单自动批改，保单号不变。</p>

          <h3 class="he_ofSubTit">保障方案</h3>
          <div class="he_ofInsTableBox">
            <table class="he_ofInsTable">
              <thead>
                <tr>
                  <th>保障项目</th>
                  ${he_products.map(he_p => `<th>${L.esc(he_p.name)}</th>`).join('')}
                </tr>
              </thead>
              <tbody>${he_tableBody}</tbody>
            </table>
          </div>
          <p class="he_ofInsNote">出险后请第一时间找铁路工作人员到场处理，并拨打24小时理赔服务电话010-12306转5报案。承保机构：中国铁路财产保险自保有限公司，保单查询与电子保单下载可登录官网 www.china-ric.com；具体保障责任、责任免除以正式保险条款为准。</p>

          <h3 class="he_ofSubTit">我的保单</h3>
          ${he_logged ? `
          <div class="he_ofInsPolicyBox">
            <table class="he_ofInsPolicy">
              <thead><tr>${he_policyHead.map(he_h => `<th>${L.esc(he_h)}</th>`).join('')}</tr></thead>
              <tbody>${he_policyBody}</tbody>
            </table>
          </div>` : `
          <div class="he_ofInsEmpty">
            <p class="he_ofInsEmptyTit">登录后查看您的保险订单</p>
            <p class="he_ofInsEmptySub">登录12306账户后，可在此查看已投保的铁路乘意险保单。</p>
            <a class="he_ofInsLogin" href="/login.html?next=${encodeURIComponent('/info.html?type=insurance')}">登录</a>
          </div>`}
        </div>
      </div>`;

    L.all('[data-policy]', he_root).forEach(he_btn => {
      he_btn.onclick = () => L.dialog('保单详情', ['保单号：' + he_btn.dataset.policy, '本页面为课程演示数据，正式保单请以中国铁路保险公司官网查询结果为准。']);
    });
    L.all('[data-refund]', he_root).forEach(he_btn => {
      he_btn.onclick = () => L.dialog('退保提示', ['保险责任开始后，投保人不得要求解除本保险合同。', '本页面为课程演示，不产生实际退保。']);
    });
  };
})();
