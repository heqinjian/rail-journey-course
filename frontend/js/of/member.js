/* 何秦剑 | 24001010418 | 2026-12-07 | Doubao */
'use strict';
/* 会员服务：按 cx.12306.cn/tlcx 铁路畅行会员页复刻（Banner 340px + 左侧会员导航 + 四张服务卡 + 会员手册/常见问题） */
(function () {
  const he_of = window.he_of = window.he_of || {};
  he_of.member = function (he_root) {
    const L = window.he_lib;
    document.title = '中国铁路12306网站';
    const he_banner = '/images/official/member/b02.jpg';
    const he_jfNav = [
      ['会员管理', 'he_ofJfIco he_iHygl', [['个人信息', '/profile.html'], ['会员等级', '/profile.html']]],
      ['积分账户', 'he_ofJfIco he_iJfzh', [['积分查询', '/member.html#points'], ['积分补登', '/member.html#points']]],
      ['积分兑换', 'he_ofJfIco he_iJfdh', [['受让人管理', '/account.html?tab=passengers'], ['兑换车票', '/member.html#exchange']]],
      ['会员专享', 'he_ofJfIco he_iHyzx', [['敬请期待', '/member.html#benefit']]],
      ['帮助中心', 'he_ofJfIco he_iBzzx', [['会员须知', '/help.html'], ['成为会员', '/register.html'], ['关于会员', '/member.html'], ['关于积分', '/member.html#points']]]
    ];
    const he_cards = [['车票预订', 'he_iCpyd', '/list.html'], ['中转换乘', 'he_iJxhc', '/transfer.html'], ['餐饮•特产', 'he_iDcfw', '/dining.html'], ['温馨服务', 'he_iWxfw', '/service.html']];
    const he_manual = ['1、开通“铁路畅行”常旅客服务的车站', '2、“铁路畅行”常旅客会员服务渠道', '3、不参与积分累积的车票', '4、购票实名制车票退票积分怎么补登?'];
    const he_faq = ['1、如何成为“铁路畅行”会员？', '2、申请“铁路畅行”会员可使用的有效身份证件有哪些？', '3、如何在12306网站、“铁路12306”手机APP申请注册成为“铁路畅行”会员？', '4、申请会员时，需要提供哪些信息？', '5、“铁路畅行”包含哪些服务？'];
    const he_ask = (he_items, he_width) => `<ul class="he_ofAsk"${he_width ? ` style="width:${he_width}"` : ''}>${he_items.map(he_text => `<li><a href="javascript:;"><span>${L.esc(he_text)}</span><i class="he_ofHelp"></i></a></li>`).join('')}</ul>`;
    he_root.innerHTML = `
<div class="he_ofSlide" style="background-image:url('${he_banner}')">
  <div class="he_ofWrap he_ofSlideWrap">
    <ul class="he_ofJfNav">
      ${he_jfNav.map(([he_name, he_ico, he_links]) => `<li class="he_ofJfItem"><a class="he_ofJfTit" href="javascript:;"><i class="${he_ico}"></i><span>${he_name}</span></a><div class="he_ofJfSub">${he_links.map(([he_text, he_href]) => `<a href="${he_href}">${he_text}</a>`).join('')}</div></li>`).join('')}
    </ul>
  </div>
  <div class="he_ofSlideHd"><a href="javascript:;" class="is-on" aria-label="第 1 张"></a><a href="javascript:;" aria-label="第 2 张"></a></div>
</div>
<div class="he_ofWhite">
  <div class="he_ofService">
    <div class="he_ofServiceTit"></div>
    <div class="he_ofServiceCon">
      <ul>
        ${he_cards.map(([he_name, he_ico, he_href]) => `<li><a href="${he_href}"><i class="he_ofSvcIco ${he_ico}"></i><span>${he_name}</span></a></li>`).join('')}
      </ul>
    </div>
  </div>
  <div class="he_ofTxtBox">
    <div class="he_ofGet">
      <div class="he_ofTitIndex"><a href="/help.html">会员手册</a><i></i></div>
      <div class="he_ofTipTit">重要提示<i></i></div>
      <div class="he_ofGetList">${he_ask(he_manual)}</div>
    </div>
    <div class="he_ofAskCol">
      <div class="he_ofTitIndex"><i></i><a class="he_ofMore" href="/help.html">更多&gt;&gt;</a></div>
      <div class="he_ofAskHead">常见问题</div>
      ${he_ask(he_faq, 500)}
    </div>
  </div>
</div>`;
    L.el('.he_ofSlideHd', he_root).addEventListener('click', (he_event) => {
      const he_dot = he_event.target.closest('a');
      if (!he_dot) return;
      const he_dots = L.all('.he_ofSlideHd a', he_root);
      he_dots.forEach(he_item => he_item.classList.toggle('is-on', he_item === he_dot));
      L.el('.he_ofSlide', he_root).style.backgroundImage = `url('/images/official/member/${he_dots.indexOf(he_dot) === 1 ? 'b02.jpg' : 'b01.jpg'}')`;
    });
    L.all('.he_ofAsk a', he_root).forEach(he_link => {
      he_link.addEventListener('click', () => L.toast('该条目为官网帮助文档，演示站暂未收录正文'));
    });
  };
})();
