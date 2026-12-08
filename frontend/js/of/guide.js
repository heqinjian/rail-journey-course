/* 何秦剑 | 24001010418 | 2026-12-07 | Doubao */
/* 铁路出行指南（复刻 /index/view/ticket/railway.html 市郊快速铁路情况介绍）
   官方结构：居中标题 + 单程/返程页签 + 线路说明 + 真表格 + 注意事项 */
(function () {
  const he_of = window.he_of = window.he_of || {};
  const L = window.he_lib || {};
  L.el = L.el || function (he_sel, he_root) { return (he_root || document).querySelector(he_sel); };
  L.esc = L.esc || function (he_s) { return String(he_s == null ? '' : he_s).replace(/[&<>"']/g, function (he_c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[he_c]; }); };

  /* 官方表格数据（ticket_railway 四张表：七滦线单程/返程、上海局市郊单程/返程） */
  const he_TRAIN_HEAD = ['始发站', '终点站', '车次', '类型', '起始时间', '到达时间'];
  const he_QILUAN_OUT = [
    ['唐山南', '古冶', 'K7651', '快速', '7:10', '7:36'],
    ['唐山', '古冶', 'K7653', '快速', '10:50', '11:16'],
    ['唐山南', '古冶', 'K7655', '快速', '13:30', '13:56'],
    ['唐山', '古冶', 'K7651', '快速', '16:30', '16:56'],
    ['唐山南', '古冶', 'K7659', '快速', '18:50', '19:16']
  ];
  const he_QILUAN_BACK = [
    ['古冶', '唐山南', 'K7652', '快速', '7:55', '8:21'],
    ['古冶', '唐山南', 'K7654', '快速', '11:40', '12:06'],
    ['古冶', '唐山南', 'K7656', '快速', '15:00', '15:26'],
    ['古冶', '唐山南', 'K7658', '快速', '17:50', '18:16'],
    ['古冶', '唐山南', 'K7660', '快速', '19:50', '20:16']
  ];
  const he_SH_OUT = [
    ['余姚', '宁波', 'S1101', '市郊', '6:39', '7:14'],
    ['余姚', '宁波', 'S1103', '市郊', '9:03', '9:38'],
    ['余姚', '宁波', 'S1105', '市郊', '14:43', '15:20'],
    ['余姚', '宁波', 'S1107', '市郊', '17:27', '18:02'],
    ['余姚', '宁波', 'S1201', '市郊', '7:47', '8:22'],
    ['余姚', '宁波', 'S1203', '市郊', '10:29', '11:04'],
    ['余姚', '宁波', 'S1205', '市郊', '16:21', '16:56'],
    ['余姚', '宁波', 'S1207', '市郊', '18:35', '19:10'],
    ['绍兴', '上虞', 'S2101', '市郊', '7:13', '7:34'],
    ['绍兴', '上虞', 'S2103', '市郊', '8:19', '8:40'],
    ['绍兴', '上虞', 'S2105', '市郊', '17:15', '17:36'],
    ['绍兴', '上虞', 'S2107', '市郊', '19:15', '19:36'],
    ['绍兴', '上虞', 'S2201', '市郊', '7:57', '8:18'],
    ['绍兴', '上虞', 'S2203', '市郊', '9:01', '9:22'],
    ['绍兴', '上虞', 'S2205', '市郊', '16:30', '16:51'],
    ['绍兴', '上虞', 'S2207', '市郊', '18:25', '18:46']
  ];
  const he_SH_BACK = [
    ['宁波', '余姚', 'S1102', '市郊', '8:00', '8:35'],
    ['宁波', '余姚', 'S1104', '市郊', '10:05', '10:40'],
    ['宁波', '余姚', 'S1106', '市郊', '16:01', '16:37'],
    ['宁波', '余姚', 'S1108', '市郊', '18:41', '19:16'],
    ['宁波', '余姚', 'S1202', '市郊', '9:18', '9:53'],
    ['宁波', '余姚', 'S1204', '市郊', '14:56', '15:31'],
    ['宁波', '余姚', 'S1206', '市郊', '17:30', '18:05'],
    ['宁波', '余姚', 'S1208', '市郊', '20:05', '20:40'],
    ['上虞', '绍兴', 'S2102', '市郊', '6:30', '6:51'],
    ['上虞', '绍兴', 'S2104', '市郊', '7:46', '8:07'],
    ['上虞', '绍兴', 'S2106', '市郊', '16:42', '17:03'],
    ['上虞', '绍兴', 'S2108', '市郊', '18:35', '18:56'],
    ['上虞', '绍兴', 'S2102', '市郊', '7:20', '7:41'],
    ['上虞', '绍兴', 'S2104', '市郊', '8:29', '8:50'],
    ['上虞', '绍兴', 'S2106', '市郊', '16:01', '15:40'],
    ['上虞', '绍兴', 'S2108', '市郊', '17:25', '17:46']
  ];

  function he_table(he_rows) {
    const he_head = '<thead><tr>' + he_TRAIN_HEAD.map(h => `<th>${h}</th>`).join('') + '</tr></thead>';
    const he_body = '<tbody>' + he_rows.map(r => '<tr>' + r.map(c => `<td>${L.esc(c)}</td>`).join('') + '</tr>').join('') + '</tbody>';
    return `<table class="he_guideTable">${he_head}${he_body}</table>`;
  }

  function he_render(he_root) {
    document.title = '市郊快速铁路 - 中国铁路12306';
    he_root.innerHTML = `<div class="he_guideWrap">
      <div class="he_qCrumb">当前位置：<a href="/index.html">车票</a><span class="sep">&gt;</span><span>更多</span><span class="sep">&gt;</span><span>市郊快速铁路</span></div>
      <div class="he_guidePanel">
        <h1 class="he_guideTitle">北京市郊快速铁路情况介绍</h1>

        <div class="he_guideTabs" data-line="qiluan">
          <div class="he_guideTabHead"><button type="button" class="on" data-dir="out">单程</button><button type="button" data-dir="back">返程</button></div>
          <div class="he_guideLine">
            <p><b>七滦线</b></p>
            <p>售票地点：唐山南、古冶　售票时间：当日当次列车移动补票　票价：4元　手续费：无</p>
          </div>
          <div class="he_guideTableWrap" data-dir="out">${he_table(he_QILUAN_OUT)}</div>
          <div class="he_guideTableWrap" data-dir="back" hidden>${he_table(he_QILUAN_BACK)}</div>
        </div>

        <h1 class="he_guideTitle he_guideTitle2">上海局市域列车时刻表</h1>

        <div class="he_guideTabs" data-line="sh">
          <div class="he_guideTabHead"><button type="button" class="on" data-dir="out">单程</button><button type="button" data-dir="back">返程</button></div>
          <div class="he_guideLine">
            <p>市郊列车线：两条线，一条是宁波-余姚间，一条是绍兴-上虞间　售票地点：均为本线车站。宁波-余姚间为宁波站、余姚站；绍兴-上虞间为绍兴站、上虞站。</p>
            <p>售票时间：车站当天开窗售票时间，均不预售，只售当日票　票价：宁波-余姚间列车票价为10元；绍兴-上虞间列车票价为8元　手续费：无</p>
          </div>
          <div class="he_guideTableWrap" data-dir="out">${he_table(he_SH_OUT)}</div>
          <div class="he_guideTableWrap" data-dir="back" hidden>${he_table(he_SH_BACK)}</div>
        </div>

        <div class="he_guideNotice">
          <h2>注意事项</h2>
          <p>1、所售车票不对号入座　　2、儿童票标准为1.2米-1.5米　　3、不实行实名制售票</p>
        </div>
      </div>
    </div>`;

    /* 单程/返程页签切换 */
    he_root.querySelectorAll('.he_guideTabs').forEach(he_tab => {
      he_tab.querySelectorAll('.he_guideTabHead button').forEach(he_btn => {
        he_btn.addEventListener('click', () => {
          he_tab.querySelectorAll('.he_guideTabHead button').forEach(b => b.classList.remove('on'));
          he_btn.classList.add('on');
          const he_dir = he_btn.dataset.dir;
          he_tab.querySelectorAll('.he_guideTableWrap').forEach(he_w => { he_w.hidden = he_w.dataset.dir !== he_dir; });
        });
      });
    });
  }

  he_of.guide = he_render;
})();
