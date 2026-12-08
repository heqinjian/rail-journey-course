/* 何秦剑 | 24001010418 | 2026-12-07 | Doubao */
/* 信用信息入口页（复刻官网首页「信用信息」栏目 + kyfw queryDishonest/init 平台声明）
   官方说明：12306 首页信用信息含「失信被执行人(自然人)公示」「失信已执行人(自然人)公布」；
   失信查询平台为 kyfw.12306.cn/otn/queryDishonest/init，本地不接后端名单数据，仅落地声明与入口。 */
(function () {
  const he_of = window.he_of = window.he_of || {};
  const L = window.he_lib || {};
  L.el = L.el || function (he_sel, he_root) { return (he_root || document).querySelector(he_sel); };
  L.esc = L.esc || function (he_s) { return String(he_s == null ? '' : he_s).replace(/[&<>"']/g, function (he_c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[he_c]; }); };

  function he_render(he_root) {
    document.title = '信用信息 - 中国铁路12306';
    he_root.innerHTML = `<div class="he_creditWrap">
      <div class="he_qCrumb">当前位置：<span>信用信息</span></div>
      <div class="he_creditPanel">
        <div class="he_creditEntry">
          <div class="he_creditCard">
            <h3>失信被执行人(自然人)公示</h3>
            <p>暂无公示数据</p>
          </div>
          <div class="he_creditCard">
            <h3>失信已执行人(自然人)公布</h3>
            <p>暂无公示数据</p>
          </div>
        </div>

        <div class="he_creditNotice">
          <h1 class="he_creditTitle">铁路旅客运输领域严重失信人信息公布与查询平台声明</h1>
          <p>　　按照国务院《征信业管理条例》、国家发展改革委等五部门《关于加强交通出行领域信用建设的指导意见》（发改运行〔2017〕10号）、国家发展改革委等八部门《关于在一定期限内适当限制特定严重失信人乘坐火车推动社会信用体系建设意见》（发改财金〔2018〕384号）的要求，为弘扬诚实守信的文明新风，倡导文明出行，维护铁路旅客运输良好秩序，对以下行为，除按有关规定进行处置外，还将记录个人身份信息，在一定期限内限制购票，并按规定向国家、地方政府相关部门和有关征信机构提供铁路旅客信用信息。</p>
          <ol class="he_creditList">
            <li>扰乱铁路站车运输秩序且危及铁路安全、造成严重社会不良影响的；</li>
            <li>在动车组列车上吸烟或者在其他列车的禁烟区域吸烟的；</li>
            <li>查处的倒卖车票、制贩假票的；</li>
            <li>冒用优惠（待）身份证件、使用伪造或无效优惠（待）身份证件购票乘车的；</li>
            <li>持伪造、过期等无效车票或冒用挂失补车票乘车的；</li>
            <li>无票乘车、越站（席）乘车且拒不补票的；</li>
            <li>依据相关法律法规应予以行政处罚的。</li>
          </ol>
          <p>　　为避免对个人信用造成影响，请旅客自觉遵守国家法律规定和铁路有关规定，自觉维护铁路旅客运输秩序。</p>
          <p>　　公示期内，被公示人可通过铁路“12306”客服电话提出异议。</p>
        </div>
      </div>
    </div>`;
  }

  he_of.credit = he_render;
})();
