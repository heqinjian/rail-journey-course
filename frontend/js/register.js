/* 何秦剑 | 24001010418 | 2026-12-03 | Codex GPT-6 */
/* 注册页：按官网表单校验后调用本地后端 */
(function () {
  'use strict';
  var he_qs = function (s, c) { return (c || document).querySelector(s); };
  var he_form = he_qs('#registForm');
  var he_btn = he_qs('#nextBtn');
  if (!he_form || !he_btn) return;

  function he_field(id) { return he_qs('#' + id); }
  function he_tip(el, msg) {
    if (!el) return;
    var li = el.closest('li');
    var box = li && li.querySelector('.tips');
    if (!box) {
      box = document.createElement('div');
      box.className = 'tips';
      (li || el.parentNode).appendChild(box);
    }
    box.textContent = msg || '';
    box.style.color = msg ? '#f3343a' : '';
    box.style.fontSize = '12px';
    box.style.paddingLeft = '10px';
    box.style.lineHeight = '1.6';
  }
  function he_clearTips() {
    Array.prototype.forEach.call(he_form.querySelectorAll('.tips'), function (t) { t.textContent = ''; });
  }
  function he_setRank(level) {
    var rank = he_qs('#_div_password_rank');
    if (!rank) return;
    var spans = rank.querySelectorAll('span, i, div');
    rank.setAttribute('data-level', level);
    if (spans.length) {
      Array.prototype.forEach.call(spans, function (s, i) {
        s.style.background = i < level ? ['#f3343a', '#ff9900', '#3b99fc'][level - 1] : '#dedede';
      });
    }
  }

  var he_pwd = he_field('passWord');
  if (he_pwd) he_pwd.addEventListener('input', function () {
    var v = he_pwd.value, lv = 0;
    if (v.length >= 6) lv = 1;
    if (v.length >= 10 && /[A-Za-z]/.test(v) && /\d/.test(v)) lv = 2;
    if (v.length >= 12 && /[A-Za-z]/.test(v) && /\d/.test(v) && /[^A-Za-z0-9]/.test(v)) lv = 3;
    he_setRank(lv);
  });

  he_form.addEventListener('submit', function (e) { e.preventDefault(); });
  he_btn.addEventListener('click', function (e) {
    e.preventDefault();
    he_clearTips();

    var user = he_field('userName'), pass = he_field('passWord'), confirm = he_field('confirmPassWord');
    var realName = he_field('regist_name'), card = he_field('cardCode');
    var mobile = he_field('mobileNo'), agree = he_field('checkAgree');

    var name = (user.value || '').trim();
    if (!name) { he_tip(user, '请输入用户名'); user.focus(); return; }
    if (!/^[A-Za-z][A-Za-z0-9_]{5,29}$/.test(name)) {
      he_tip(user, '用户名为 6-30 位字母、数字或“_”，且需字母开头'); user.focus(); return;
    }
    if (!pass.value || pass.value.length < 6 || pass.value.length > 20) {
      he_tip(pass, '密码为 6-20 位字母、数字或符号'); pass.focus(); return;
    }
    if (pass.value !== confirm.value) { he_tip(confirm, '两次输入的密码不一致'); confirm.focus(); return; }
    if (!realName.value.trim()) { he_tip(realName, '请输入姓名'); realName.focus(); return; }
    if (!card.value.trim()) { he_tip(card, '请输入证件号码'); card.focus(); return; }
    if (!mobile.value.trim()) { he_tip(mobile, '请输入手机号码'); mobile.focus(); return; }
    if (!/^1[3-9]\d{9}$/.test(mobile.value.trim())) { he_tip(mobile, '请输入正确的 11 位手机号码'); mobile.focus(); return; }
    if (!agree.checked) { alert('请先阅读并同意《中国铁路客户服务中心网站服务条款》和《隐私权政策》'); return; }

    he_btn.style.pointerEvents = 'none';
    var old = he_btn.textContent;
    he_btn.textContent = '提交中…';
    fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: name, name: realName.value.trim(), password: pass.value })
    }).then(function (r) { return r.json(); }).then(function (res) {
      if (res.code !== 0 || !res.data || !res.data.token) {
        throw new Error(res.msg || '注册失败');
      }
      localStorage.setItem('he_user', JSON.stringify(res.data.token));
      if (res.data.user && res.data.user.he_name) {
        localStorage.setItem('he_name', JSON.stringify(res.data.user.he_name));
      }
      var done = document.createElement('div');
      done.textContent = '注册成功，正在进入首页…';
      done.style.cssText = 'margin:0 0 14px 0;color:#2e9c50;font-size:14px;text-align:center';
      he_btn.parentNode.parentNode.insertBefore(done, he_btn.parentNode);
      setTimeout(function () { location.href = '/index.html'; }, 900);
    }).catch(function (err) {
      he_tip(user, err.message || '注册失败，请稍后重试');
      he_btn.style.pointerEvents = '';
      he_btn.textContent = old;
    });
  });
})();
