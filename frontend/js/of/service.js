/* 何秦剑 | 24001010418 | 2026-12-07 | Doubao */
'use strict';
/* 站车服务：约车服务、便民托运、车站引导、站车风采（按官网 index/view/station 与 mormhweb 复刻） */
(function () {
  const he_of = window.he_of = window.he_of || {};
  const he_article = (he_title, he_crumb, he_body) => {
    const L = window.he_lib;
    L.el('#he_main').innerHTML = `<div class="he_ofWrap"><div class="he_ofCrumb">当前位置： <a href="/service.html">站车服务</a> &gt; <a href="javascript:;">${he_crumb}</a></div></div>
<div class="he_ofArticle"><h3 class="he_ofArtTitle">${he_title}</h3><div class="he_ofCont">${he_body}</div></div>`;
  };

  /* ===== 约车服务 ===== */
  he_of['service-car'] = function () {
    document.title = '中国铁路12306网站';
    he_article('12306网约车服务', '约车服务', `
<h3 class="he_ofSubTit">服务介绍</h3>
<p class="he_ofPara">为满足旅客多样化出行需求，帮助旅客解决“点到点”的出行难题，铁路12306为旅客提供接送站/机、实时打车等约车服务。目前为旅客提供超过400个城市的网约车服务，覆盖火车站、机场等交通枢纽，提供的服务车型涵盖经济、舒适、商务、豪华等，并推出一系列优惠活动，让旅客出行稳在车速、准在时间、快在接单、惠在价格、赢在体验。</p>
<div class="he_ofImgBox"><img src="/images/official/car/shared_new01.jpg" alt="12306约车宣传图片"></div>
<h3 class="he_ofSubTit">如何约车？</h3>
<p class="he_ofPara">1、12306APP包含多个约车入口，您可以随时随地下单。当您购买火车票后选择约车服务，可以与您的行程精准匹配，省时省心。</p>
<div class="he_ofImgBox"><img src="/images/official/car/shared_new02.png" alt="多个约车入口" style="max-height:400px"></div>
<p class="he_ofPara">2、12306约车联合网约车聚合平台和运力供应商为您提供多种车型，您可自主选择下单，价格透明又安心。</p>
<div class="he_ofImgBox"><img src="/images/official/car/shared_new03.png" alt="多车型" style="max-height:590px"></div>
<p class="he_ofPara">扫描二维码并下载12306APP，带您体验优质网约车服务。如您在约车过程中出现任何问题，请拨打客服电话4008812306。铁路12306约车，陪伴您的每一段旅程。</p>
<div class="he_ofImgBox"><img src="/images/official/common/download.png" alt="下载12306APP" style="width:258px"></div>`);
  };
})();
