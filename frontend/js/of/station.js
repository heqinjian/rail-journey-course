/* 何秦剑 | 24001010418 | 2026-12-07 | Doubao */
'use strict';
/* 车站引导 / 站车风采：按官网 mormhweb/czyd_2143 与 mormhweb/zcfc_2548 复刻
   左侧省份导航 + 右侧面包屑条 + 中国地图；点省份切换为该省官方收录的车站/风采卡片列表。
   数据来源：12306 官网对应栏目子页抓取（站名、配图）；官网未收录的省份保持空状态，未编造。 */
(function () {
  const he_of = window.he_of = window.he_of || {};
  const he_IMG = '/images/official/station/';

  /* ===== 官方抓取数据：站名与配图均来自官网子页，空数组表示官网原本未收录 ===== */
  const he_STATION_DATA = {
    station: [
  { code: 'bj', name: '北京', items: [ {n: '北京朝阳站', i: 'station_bj_00.jpg'}, {n: '北京站', i: 'station_bj_01.jpg'}, {n: '北京西站', i: 'station_bj_02.jpg'}, {n: '北京南站', i: 'station_bj_03.jpg'}, {n: '北京北站', i: 'station_bj_04.jpg'} ] },
  { code: 'tj', name: '天津', items: [ {n: '塘沽', i: 'station_tj_00.jpg'}, {n: '天津西站', i: 'station_tj_01.jpg'}, {n: '天津站', i: 'station_tj_02.jpg'} ] },
  { code: 'hb', name: '河北', items: [ {n: '石家庄站', i: 'station_hb_00.jpg'}, {n: '山海关', i: 'station_hb_01.jpg'} ] },
  { code: 'sx', name: '山西', items: [] },
  { code: 'nmg', name: '内蒙古', items: [ {n: '包头站', i: 'station_nmg_00.jpg'}, {n: '包头东站', i: 'station_nmg_01.jpg'}, {n: '呼和浩特', i: 'station_nmg_02.jpg'}, {n: '通辽', i: 'station_nmg_03.jpg'} ] },
  { code: 'ln_yd', name: '辽宁', items: [ {n: '丹东站', i: 'station_ln_yd_00.jpg'}, {n: '锦州站', i: 'station_ln_yd_01.jpg'}, {n: '金州站', i: 'station_ln_yd_02.jpg'}, {n: '大连站', i: 'station_ln_yd_03.jpg'}, {n: '沈阳站', i: 'station_ln_yd_04.jpg'}, {n: '沈阳北站', i: 'station_ln_yd_05.jpg'} ] },
  { code: 'jl', name: '吉林', items: [ {n: '长春站', i: 'station_jl_00.jpg'} ] },
  { code: 'hlj', name: '黑龙江', items: [] },
  { code: 'sh', name: '上海', items: [ {n: '上海南站', i: 'station_sh_00.jpg'}, {n: '上海站', i: 'station_sh_01.jpg'} ] },
  { code: 'js', name: '江苏', items: [ {n: '南京站', i: 'station_js_00.jpg'} ] },
  { code: 'zj', name: '浙江', items: [ {n: '杭州站', i: 'station_zj_00.jpg'} ] },
  { code: 'ah', name: '安徽', items: [ {n: '合肥站', i: 'station_ah_00.jpg'} ] },
  { code: 'fj', name: '福建', items: [ {n: '福州站', i: 'station_fj_00.jpg'}, {n: '厦门站', i: 'station_fj_01.jpg'} ] },
  { code: 'jx', name: '江西', items: [ {n: '鹰潭站', i: 'station_jx_00.jpg'}, {n: '南昌站', i: 'station_jx_01.jpg'} ] },
  { code: 'sd', name: '山东', items: [] },
  { code: 'hn', name: '河南', items: [ {n: '驻马店站(图)', i: 'station_hn_00.gif'}, {n: '漯河站', i: 'station_hn_01.jpg'}, {n: '信阳站(图)', i: 'station_hn_02.jpg'}, {n: '信阳站(图)', i: 'station_hn_03.jpg'} ] },
  { code: 'hub', name: '湖北', items: [ {n: '武汉站', i: 'station_hub_00.jpg'}, {n: '武昌站', i: 'station_hub_01.jpg'}, {n: '汉口站', i: 'station_hub_02.jpg'}, {n: '襄樊站', i: 'station_hub_03.jpg'}, {n: '宜昌站', i: 'station_hub_04.jpg'}, {n: '十堰站', i: 'station_hub_05.jpg'} ] },
  { code: 'hun', name: '湖南', items: [ {n: '长沙南站', i: 'station_hun_00.jpg'}, {n: '长沙站', i: 'station_hun_01.jpg'} ] },
  { code: 'gd', name: '广东', items: [ {n: '广州北站', i: 'station_gd_00.jpg'}, {n: '广州东站', i: 'station_gd_01.jpg'}, {n: '广州南站', i: 'station_gd_02.jpg'}, {n: '广州站', i: 'station_gd_03.jpg'}, {n: '深圳西', i: 'station_gd_04.jpg'}, {n: '深圳站(图)', i: 'station_gd_05.jpg'} ] },
  { code: 'gx', name: '广西', items: [ {n: '南宁站', i: 'station_gx_00.jpg'} ] },
  { code: 'hain', name: '海南', items: [] },
  { code: 'cq', name: '重庆', items: [ {n: '重庆', i: 'station_cq_00.jpg'}, {n: '重庆北站', i: 'station_cq_01.jpg'} ] },
  { code: 'sc', name: '四川', items: [ {n: '成都站', i: 'station_sc_00.jpg'} ] },
  { code: 'gz', name: '贵州', items: [ {n: '贵阳站', i: 'station_gz_00.jpg'} ] },
  { code: 'yn', name: '云南', items: [ {n: '昆明站', i: 'station_yn_00.jpg'} ] },
  { code: 'xz', name: '西藏', items: [ {n: '拉萨站', i: 'station_xz_00.jpg'} ] },
  { code: 'shx', name: '陕西', items: [ {n: '西安站(图)', i: 'station_shx_00.jpg'} ] },
  { code: 'gs', name: '甘肃', items: [ {n: '天水站', i: 'station_gs_00.jpg'}, {n: '兰州站', i: 'station_gs_01.jpg'} ] },
  { code: 'nx', name: '宁夏', items: [ {n: '银川站', i: 'station_nx_00.gif'} ] },
  { code: 'qh', name: '青海', items: [ {n: '西宁站', i: 'station_qh_00.jpg'} ] },
  { code: 'xj', name: '新疆', items: [ {n: '乌鲁木齐站', i: 'station_xj_00.jpg'}, {n: '乌鲁木齐南站', i: 'station_xj_01.jpg'} ] },
  { code: 'xg', name: '香港', items: [] },
  { code: 'am', name: '澳门', items: [] },
  { code: 'tw', name: '台湾', items: [] }
],
    scenery: [
  { code: 'bj', name: '北京', items: [ {n: '动车组席位', i: 'scenery_bj_00.jpg'}, {n: '北京北站', i: 'scenery_bj_01.jpg'}, {n: '北京站', i: 'scenery_bj_02.jpg'}, {n: '北京南站', i: 'scenery_bj_03.png'}, {n: '北京西站', i: 'scenery_bj_04.jpg'} ] },
  { code: 'tj', name: '天津', items: [ {n: '天津南站', i: 'scenery_tj_00.png'}, {n: '天津站', i: 'scenery_tj_01.jpg'}, {n: '天津西站', i: 'scenery_tj_02.png'}, {n: '塘沽站', i: 'scenery_tj_03.jpg'} ] },
  { code: 'hb', name: '河北', items: [ {n: '石家庄站', i: 'scenery_hb_00.jpg'}, {n: '廊坊站', i: 'scenery_hb_01.png'}, {n: '山海关', i: 'scenery_hb_02.jpg'} ] },
  { code: 'sx', name: '山西', items: [] },
  { code: 'nmg', name: '内蒙古', items: [ {n: '包头站', i: 'scenery_nmg_00.jpg'}, {n: '包头东站', i: 'scenery_nmg_01.jpg'}, {n: '呼和浩特站', i: 'scenery_nmg_02.jpg'}, {n: '通辽', i: 'scenery_nmg_03.jpg'} ] },
  { code: 'ln', name: '辽宁', items: [ {n: '锦州站', i: 'scenery_ln_00.jpg'}, {n: '大连站(图)', i: 'scenery_ln_01.jpg'}, {n: '丹东站', i: 'scenery_ln_02.jpg'} ] },
  { code: 'jl', name: '吉林', items: [ {n: '长春站', i: 'scenery_jl_00.jpg'} ] },
  { code: 'hlj', name: '黑龙江', items: [] },
  { code: 'sh', name: '上海', items: [ {n: '上海站', i: 'scenery_sh_00.jpg'} ] },
  { code: 'js', name: '江苏', items: [ {n: '南京站', i: 'scenery_js_00.jpg'}, {n: '苏州北站', i: 'scenery_js_01.png'}, {n: '常州北站', i: 'scenery_js_02.png'}, {n: '徐州东站', i: 'scenery_js_03.png'}, {n: '镇江南站', i: 'scenery_js_04.png'}, {n: '丹阳北站', i: 'scenery_js_05.png'}, {n: '昆山南站', i: 'scenery_js_06.png'} ] },
  { code: 'zj', name: '浙江', items: [ {n: '杭州站', i: 'scenery_zj_00.jpg'} ] },
  { code: 'ah', name: '安徽', items: [ {n: '蚌埠南站', i: 'scenery_ah_00.png'}, {n: '宿州东站', i: 'scenery_ah_01.png'}, {n: '合肥站', i: 'scenery_ah_02.jpg'}, {n: '滁州站', i: 'scenery_ah_03.png'}, {n: '定远站', i: 'scenery_ah_04.png'} ] },
  { code: 'fj', name: '福建', items: [ {n: '福州站', i: 'scenery_fj_00.jpg'}, {n: '厦门站', i: 'scenery_fj_01.jpg'} ] },
  { code: 'jx', name: '江西', items: [ {n: '鹰潭站', i: 'scenery_jx_00.jpg'}, {n: '南昌站', i: 'scenery_jx_01.jpg'} ] },
  { code: 'sd', name: '山东', items: [ {n: '德州东站', i: 'scenery_sd_00.png'}, {n: '泰安站', i: 'scenery_sd_01.png'}, {n: '枣庄站', i: 'scenery_sd_02.png'}, {n: '滕州东站', i: 'scenery_sd_03.png'}, {n: '曲阜东站', i: 'scenery_sd_04.png'} ] },
  { code: 'hn', name: '河南', items: [ {n: '漯河站', i: 'scenery_hn_00.jpg'}, {n: '信阳站', i: 'scenery_hn_01.jpg'} ] },
  { code: 'hub', name: '湖北', items: [ {n: '武昌站', i: 'scenery_hub_00.jpg'}, {n: '汉口站', i: 'scenery_hub_01.jpg'}, {n: '襄樊站', i: 'scenery_hub_02.jpg'}, {n: '十堰站', i: 'scenery_hub_03.jpg'} ] },
  { code: 'hun', name: '湖南', items: [ {n: '长沙站', i: 'scenery_hun_00.jpg'} ] },
  { code: 'gd', name: '广东', items: [ {n: '广州站', i: 'scenery_gd_00.jpg'}, {n: '深圳站', i: 'scenery_gd_01.jpg'} ] },
  { code: 'gx', name: '广西', items: [] },
  { code: 'hain', name: '海南', items: [] },
  { code: 'cq', name: '重庆', items: [ {n: '重庆站', i: 'scenery_cq_00.jpg'}, {n: '重庆北站', i: 'scenery_cq_01.jpg'} ] },
  { code: 'sc', name: '四川', items: [ {n: '成都站', i: 'scenery_sc_00.jpg'} ] },
  { code: 'gz', name: '贵州', items: [ {n: '贵阳站', i: 'scenery_gz_00.jpg'} ] },
  { code: 'yn', name: '云南', items: [ {n: '昆明站', i: 'scenery_yn_00.jpg'} ] },
  { code: 'xz', name: '西藏', items: [ {n: '拉萨站', i: 'scenery_xz_00.jpg'} ] },
  { code: 'shx', name: '陕西', items: [ {n: '西安站', i: 'scenery_shx_00.jpg'} ] },
  { code: 'gs', name: '甘肃', items: [ {n: '兰州站', i: 'scenery_gs_00.jpg'} ] },
  { code: 'nx', name: '宁夏', items: [ {n: '银川车站', i: 'scenery_nx_00.jpg'} ] },
  { code: 'qh', name: '青海', items: [ {n: '西宁站', i: 'scenery_qh_00.jpg'} ] },
  { code: 'xj', name: '新疆', items: [ {n: '乌鲁木齐站', i: 'scenery_xj_00.jpg'} ] },
  { code: 'xg', name: '香港', items: [] },
  { code: 'am', name: '澳门', items: [] },
  { code: 'tw', name: '台湾', items: [] }
]
  };

  function he_render(he_root, he_kind) {
    const L = window.he_lib;
    const he_crumbName = he_kind === 'station' ? '车站引导' : '站车风采';
    document.title = '中国铁路12306网站';
    const he_provs = he_STATION_DATA[he_kind];

    const he_provItems = he_provs.map(function (he_prov) {
      return '<dd><a href="javascript:;" data-code="' + he_prov.code + '">' + L.esc(he_prov.name) + '</a></dd>';
    }).join('');

    he_root.innerHTML = `
<div class="he_ofStationWrap">
  <div class="he_ofStationSide" id="leftKslide">
    <dl class="he_ofStationCol" id="hySubCol" role="navigation" aria-label="${he_crumbName}">
      <dt>车站引导</dt>
      ${he_provItems}
    </dl>
  </div>
  <div class="he_ofStationMain" id="rightKslide">
    <div class="he_ofCrumbBar">
      <div class="he_ofCrumbL"><img src="${he_IMG}c_l.gif" height="31" width="9" alt=""></div>
      <div class="he_ofCrumbC">
        <img src="${he_IMG}c_d.gif" height="13" width="5" align="absMiddle" alt="">&nbsp;<a href="/index.html" title="首页" class="CurrChnlCls">首页</a>&nbsp;<span id="he_ofCrumbTail">&gt;&nbsp;<a href="javascript:;" title="${he_crumbName}" class="CurrChnlCls">${he_crumbName}</a></span>
      </div>
      <div class="he_ofCrumbR"><img src="${he_IMG}c_r.gif" height="31" width="9" alt=""></div>
    </div>
    <div class="he_ofContent">
      <div class="he_bTop"><div class="he_bTopL"></div><div class="he_bTopC"></div><div class="he_bTopR"></div></div>
      <div class="he_bCen"><div class="he_bCenL"></div><div class="he_bCenC" id="he_ofStationPanel">
        <div class="TRS_Editor"><div align="center"><img width="550" height="390" alt="中国地图" border="0" src="${he_IMG}map3.gif"></div></div>
      </div><div class="he_bCenR"></div></div>
      <div class="he_bBot"><div class="he_bBotL"></div><div class="he_bBotC"></div><div class="he_bBotR"></div></div>
    </div>
  </div>
</div>`;

    const he_panel = L.el('#he_ofStationPanel', he_root);
    const he_tail = L.el('#he_ofCrumbTail', he_root);

    function he_showMap() {
      he_panel.innerHTML = '<div class="TRS_Editor"><div align="center"><img width="550" height="390" alt="中国地图" border="0" src="' + he_IMG + 'map3.gif"></div></div>';
      he_tail.innerHTML = '&gt;&nbsp;<a href="javascript:;" title="' + he_crumbName + '" class="CurrChnlCls">' + he_crumbName + '</a>';
    }

    function he_showProvince(he_code) {
      const he_prov = he_provs.find(function (p) { return p.code === he_code; });
      if (!he_prov) return;
      he_tail.innerHTML = '&gt;&nbsp;<a href="javascript:;" class="CurrChnlCls" data-back="1">' + he_crumbName + '</a>&nbsp;&gt;&nbsp;<a href="javascript:;" title="' + L.esc(he_prov.name) + '" class="CurrChnlCls" data-back="1">' + L.esc(he_prov.name) + '</a>';
      if (!he_prov.items.length) {
        he_panel.innerHTML = '';
        return;
      }
      const he_cards = he_prov.items.map(function (it) {
        const he_img = it.i ? '<img src="' + he_IMG + 'photos/' + L.esc(it.i) + '" width="180" height="140" border="0" alt="' + L.esc(it.n) + '">' : '';
        return '<li><a href="javascript:;">' + he_img + '</a><h3><a href="javascript:;" target="_blank">' + L.esc(it.n) + '</a></h3></li>';
      }).join('');
      he_panel.innerHTML = '<ul class="list_pic clearfix">' + he_cards + '</ul>';
    }

    he_root.querySelectorAll('.he_ofStationCol dd a').forEach(function (a) {
      a.addEventListener('click', function () { he_showProvince(a.dataset.code); });
    });
    he_tail.addEventListener('click', function (e) {
      if (e.target.closest('[data-back]')) he_showMap();
    });
  }

  /* service.html?type=station / ?type=scenery 入口 */
  he_of['service-station'] = function (he_root) { he_render(he_root, 'station'); };
  he_of['service-scenery'] = function (he_root) { he_render(he_root, 'scenery'); };
  /* 独立外壳 station.html / scenery.html 入口 */
  he_of.station = function (he_root) { he_render(he_root, 'station'); };
  he_of.scenery = function (he_root) { he_render(he_root, 'scenery'); };
})();
