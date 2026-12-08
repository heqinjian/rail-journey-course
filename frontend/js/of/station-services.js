// 何秦剑 | 24001010418 | 2026-12-07 | Doubao
'use strict';
/* 温馨服务表单页：重点旅客预约、遗失物品查找、接送站、意见反馈。
   官方 otn/view 对应页面未登录均跳转登录页、www 静态路径已下线，
   本模块按官方公开的服务说明与表单字段版式重建，提交仅作课程演示，不接入铁路部门接口。 */
(function () {
  const he_of = window.he_of = window.he_of || {};

  function he_svcPage(he_title, he_crumb, he_intro, he_fields, he_note) {
    return function (he_root) {
      const L = window.he_lib;
      document.title = he_title + ' - 中国铁路12306';
      const he_fieldHTML = he_fields.map(function (he_f) {
        const [he_name, he_label, he_type, he_placeholder] = he_f;
        let he_ctrl = '';
        if (he_type === 'select') {
          he_ctrl = `<select name="${he_name}" required>${he_f[4].map(he_opt => `<option value="${L.esc(he_opt)}">${L.esc(he_opt)}</option>`).join('')}</select>`;
        } else if (he_type === 'textarea') {
          he_ctrl = `<textarea name="${he_name}" rows="4" placeholder="${L.esc(he_placeholder || '')}"></textarea>`;
        } else {
          he_ctrl = `<input type="${he_type}" name="${he_name}" placeholder="${L.esc(he_placeholder || '')}" required>`;
        }
        return `<div class="he_svcRow"><label class="he_svcLabel" for="he_${he_name}">${L.esc(he_label)}</label><label>${he_ctrl}</label></div>`;
      }).join('');
      he_root.innerHTML = `
<div class="he_ofWrap"><div class="he_ofCrumb">当前位置： <a href="/service.html">温馨服务</a> &gt; <span>${L.esc(he_crumb)}</span></div></div>
<div class="he_ofArticle">
  <h3 class="he_ofArtTitle">${L.esc(he_title)}</h3>
  <div class="he_ofCont">
    <p class="he_ofPara">${L.esc(he_intro)}</p>
    <form id="he_svcForm" class="he_svcForm">${he_fieldHTML}
      <div class="he_svcActions"><button type="submit" class="he_button">提交申请</button></div>
    </form>
    <p class="he_svcNotice">${L.esc(he_note)}</p>
  </div>
</div>`;
      L.form('#he_svcForm', function () {
        L.dialog('提交成功', ['受理编号：' + Date.now().toString().slice(-6), '课程演示环境，信息不会提交至铁路部门，工作人员也不会据此与您联系。']);
      });
    };
  }

  /* 重点旅客预约：官方入口 otn/view/icentre_qxyyInfo.html（未登录跳转登录页） */
  he_of['service-special'] = he_svcPage(
    '重点旅客预约',
    '特殊重点旅客',
    '为方便老、幼、病、残、孕等重点旅客出行，铁路部门在车站和列车上提供重点旅客预约服务。您可提前登记乘车信息与服务需求，车站工作人员将为您提供相应协助。',
    [
      ['name', '旅客姓名', 'text', '与身份证件一致的姓名'],
      ['certType', '证件类型', 'select', '', ['居民身份证', '港澳居民居住证', '台湾居民居住证', '护照', '外国人永久居留身份证']],
      ['cert', '证件号码', 'text', '乘车人有效身份证件号码'],
      ['phone', '手机号码', 'tel', '便于工作人员联系'],
      ['station', '服务车站', 'text', '办理服务的车站'],
      ['date', '乘车日期', 'date', ''],
      ['train', '车次', 'text', '如 G1234'],
      ['need', '服务需求', 'select', '', ['轮椅服务', '担架服务', '进出站引导', '重点旅客接送']],
      ['remark', '备注', 'textarea', '其他需要说明的事项']
    ],
    '说明：官方该业务在 12306 网站需登录后办理；本页为课程演示版式，表单数据不会进入铁路部门系统。'
  );

  /* 遗失物品查找：官方入口 otn/view/icentre_lostInfo.html（未登录跳转登录页） */
  he_of['service-lost'] = he_svcPage(
    '遗失物品查找',
    '遗失物品',
    '在车站或列车上遗失物品后，可登记遗失物品信息，车站工作人员将协助查找。找到物品后，将按登记的联系方式与旅客联系。',
    [
      ['station', '遗失车站', 'text', '物品遗失所在车站'],
      ['train', '车次', 'text', '如 G1234，未乘车可留空'],
      ['date', '遗失日期', 'date', ''],
      ['item', '物品名称', 'text', '如 黑色双肩包、手提电脑'],
      ['desc', '物品描述', 'textarea', '物品品牌、颜色、特征等详细描述'],
      ['phone', '联系电话', 'tel', '便于反馈查找结果']
    ],
    '说明：官方遗失物品登记在 12306 网站需登录后办理；本页为课程演示版式，表单数据不会进入铁路部门系统。'
  );

  /* 接送站服务：官方静态页 custom_PickUp.html 已下线至错误页 */
  he_of['service-pickup'] = he_svcPage(
    '接送站服务',
    '接送站',
    '为有需要的旅客提供接送站凭证办理服务，可凭乘车人车票与身份证件办理接送站手续。',
    [
      ['station', '车站', 'text', '接站或送站的车站'],
      ['train', '车次', 'text', '如 G1234'],
      ['date', '乘车日期', 'date', ''],
      ['name', '旅客姓名', 'text', '被接送旅客姓名'],
      ['cert', '证件号码', 'text', '被接送旅客身份证件号码'],
      ['type', '服务类型', 'select', '', ['接站', '送站']]
    ],
    '说明：官方接送站静态页面已下线，业务入口以 12306 网站实时公布为准；本页为课程演示版式。'
  );

  /* 意见反馈：官方入口 advice_adviceInfo.html（未登录跳转登录页 / 静态路径已下线） */
  he_of['service-feedback'] = he_svcPage(
    '意见反馈',
    '意见建议',
    '您在使用铁路12306网站或乘车过程中，如对网站服务、客运服务有意见或建议，可在此提交反馈信息。',
    [
      ['type', '反馈类型', 'select', '', ['网站服务建议', '购票咨询', '客运服务建议', '投诉建议', '其他']],
      ['content', '反馈内容', 'textarea', '请详细描述您遇到的问题或建议'],
      ['phone', '联系方式', 'tel', '便于回复反馈（选填）']
    ],
    '说明：官方意见反馈需登录后提交；本页为课程演示版式，反馈内容不会提交至铁路部门。'
  );
})();
