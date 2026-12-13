/* 何秦剑 | 24001010418 | 2026-12-03 | Codex GPT-6 */
import { Router } from 'express';
import { randomUUID, timingSafeEqual } from 'node:crypto';
import { he_db } from './database.js';
import { he_entities, he_query, he_trainSelect, he_password, he_passwordMatches } from './models.js';

export const he_api = Router();
const he_sessions = new Map();
const he_success = (he_res, he_data) => he_res.json({ code: 0, msg: '成功', data: he_data });
function he_require(he_condition, he_msg, he_status = 400) {
  if (!he_condition) throw Object.assign(Error(he_msg), { status: he_status });
}
const he_text = (he_value, he_limit = 80) => typeof he_value === 'string' ? he_value.trim().slice(0, he_limit) : '';
const he_today = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Shanghai' }).format(new Date());
function he_date(he_input) {
  const he_value = he_input || he_today();
  he_require(/^\d{4}-\d{2}-\d{2}$/.test(he_value) && Number.isFinite(Date.parse(he_value)) &&
    new Date(he_value).toISOString().slice(0, 10) === he_value, '日期格式不正确');
  return he_value;
}
function he_page(he_req) { return Math.min(100000, Math.max(1, Number.parseInt(he_req.query.page) || 1)); }
async function he_auth(he_req, he_res, he_next) {
  const he_key = (he_req.get('authorization') || '').replace(/^Bearer /, '');
  const he_session = he_sessions.get(he_key);
  he_require(he_session?.expires > Date.now(), '请先登录', 401);
  const [he_user] = await he_query('SELECT he_id,he_username,he_name,he_role FROM he_users WHERE he_id=?', [he_session.id]);
  he_require(he_user, '请先登录', 401);
  he_req.he_user = he_user;
  he_req.he_key = he_key;
  he_next();
}
function he_admin(he_req, he_res, he_next) {
  he_require(he_req.he_user.he_role === 'admin', '需要管理员权限', 403);
  he_next();
}
function he_authResult(he_res, he_user) {
  const he_token = randomUUID();
  for (const [he_key, he_session] of he_sessions) {
    if (he_session.expires <= Date.now()) he_sessions.delete(he_key);
  }
  he_sessions.set(he_token, { id: he_user.he_id, expires: Date.now() + 86400000 });
  const { he_password: he_ignored, ...he_safe } = he_user;
  he_success(he_res, { token: he_token, user: he_safe });
}
he_api.post(['/auth/register','/admin/register'], async (he_req, he_res) => {
  const { username: he_username, password: he_secret, name: he_name, invite: he_invite } = he_req.body;
  he_require(typeof he_username === 'string' && /^[a-zA-Z0-9_]{3,40}$/.test(he_username), '账号需为 3～40 位英文字母、数字或下划线');
  he_require(typeof he_secret === 'string' && he_secret.length >= 8 && he_secret.length <= 72, '密码需为 8～72 个字符');
  he_require(he_text(he_name, 50), '请输入昵称');
  const he_isAdmin = he_req.path.startsWith('/admin');
  if (he_isAdmin) {
    const he_expected = Buffer.from(process.env.ADMIN_INVITE || '');
    const he_given = Buffer.from(he_text(he_invite, 200));
    he_require(he_expected.length && he_expected.length === he_given.length && timingSafeEqual(he_expected, he_given), '邀请码无效', 403);
  }
  const he_role = he_isAdmin ? 'admin' : 'user';
  const he_created = await he_query('INSERT INTO he_users (he_username,he_password,he_name,he_role) VALUES (?,?,?,?)',
    [he_username, he_password(he_secret), he_text(he_name, 50), he_role]);
  he_authResult(he_res, { he_id: he_created.insertId, he_username, he_name: he_text(he_name, 50), he_role });
});
he_api.post(['/auth/login','/admin/login'], async (he_req, he_res) => {
  const [he_user] = await he_query('SELECT * FROM he_users WHERE he_username=?', [he_text(he_req.body.username, 40)]);
  const he_secret = he_req.body.password;
  he_require(he_user && typeof he_secret === 'string' && he_secret.length <= 72 && he_passwordMatches(he_secret, he_user.he_password), '账号或密码错误', 401);
  if (he_req.path.startsWith('/admin')) he_require(he_user.he_role === 'admin', '需要管理员权限', 403);
  he_authResult(he_res, he_user);
});
he_api.post('/auth/logout', he_auth, (he_req, he_res) => {
  he_sessions.delete(he_req.he_key);
  he_success(he_res, null);
});
he_api.get('/me', he_auth, (he_req, he_res) => he_success(he_res, he_req.he_user));
he_api.patch('/me', he_auth, async (he_req, he_res) => {
  const he_name = he_text(he_req.body.name, 50);
  he_require(he_name, '请输入昵称');
  await he_query('UPDATE he_users SET he_name=? WHERE he_id=?', [he_name, he_req.he_user.he_id]);
  he_success(he_res, { ...he_req.he_user, he_name });
});
he_api.get('/stations', async (he_req, he_res) => he_success(he_res, await he_query('SELECT * FROM he_stations ORDER BY he_id')));
async function he_trains(he_req, he_res) {
  const he_q = he_req.query;
  const he_kw = '%' + he_text(he_q.q) + '%';
  const he_sql = ' WHERE (f.he_name LIKE ? OR f.he_city LIKE ?) AND (g.he_name LIKE ? OR g.he_city LIKE ?) AND (t.he_number LIKE ? OR f.he_name LIKE ? OR g.he_name LIKE ?) AND (?=0 OR LEFT(t.he_number,1) IN (\'G\',\'D\',\'C\'))';
  const he_from = '%' + he_text(he_q.from) + '%';
  const he_to = '%' + he_text(he_q.to) + '%';
  const he_rows = await he_query(he_trainSelect + he_sql + ' ORDER BY t.he_departure', [
    he_date(he_q.date), he_from, he_from, he_to, he_to, he_kw, he_kw, he_kw, Number(he_q.fast === '1')
  ]);
  const he_minutes = he_clock => Number(he_clock.slice(0,2)) * 60 + Number(he_clock.slice(3,5));
  const he_periods = {
    morning: he_hour => he_hour >= 6 && he_hour < 12,
    afternoon: he_hour => he_hour >= 12 && he_hour < 18,
    evening: he_hour => he_hour < 6 || he_hour >= 18
  };
  const he_period = Object.hasOwn(he_periods,he_q.time) ? he_periods[he_q.time] : () => true;
  const he_results = he_rows.filter(he_train =>
    he_period(Number(he_train.he_departure.slice(0,2))) &&
    (he_q.available !== '1' || he_train.he_remaining > 0)
  ).map(he_train => ({
    ...he_train,
    he_duration: (he_minutes(he_train.he_arrival) - he_minutes(he_train.he_departure) + 1440) % 1440
  }));
  if (he_q.sort === 'duration') he_results.sort((he_a,he_b) => he_a.he_duration - he_b.he_duration);
  if (he_q.sort === 'price') he_results.sort((he_a,he_b) => Number(he_a.he_price) - Number(he_b.he_price));
  const he_index = (he_page(he_req) - 1) * 6;
  he_success(he_res, { total: he_results.length, list: he_results.slice(he_index, he_index + 6) });
}
he_api.get(['/trains','/trains/search'], he_trains);
he_api.get('/trains/:id', async (he_req, he_res) => {
  const [he_row] = await he_query(he_trainSelect + ' WHERE t.he_id=?', [he_date(he_req.query.date), he_req.params.id]);
  he_require(he_row, '没有找到车次', 404);
  he_success(he_res, he_row);
});
he_api.get('/notices', async (he_req, he_res) => he_success(he_res, await he_query('SELECT * FROM he_notices ORDER BY he_id')));
he_api.get('/orders', he_auth, async (he_req, he_res) => {
  he_success(he_res, await he_query("SELECT *,DATE_FORMAT(he_date,'%Y-%m-%d') AS he_date FROM he_orders WHERE he_user=? ORDER BY he_id DESC", [he_req.he_user.he_id]));
});
he_api.post('/orders', he_auth, async (he_req, he_res) => {
  const he_day = he_date(he_req.body.date);
  he_require(he_day >= he_today(), '乘车日期已经过去');
  const he_conn = await he_db.getConnection();
  try {
    await he_conn.beginTransaction();
    const [he_lock] = await he_query('SELECT he_id FROM he_trains WHERE he_id=? FOR UPDATE', [he_req.body.train ?? null], he_conn);
    he_require(he_lock, '没有找到车次', 404);
    const [he_row] = await he_query(he_trainSelect + ' WHERE t.he_id=?', [he_day, he_lock.he_id], he_conn);
    he_require(he_row.he_remaining > 0, '当前车次没有余票', 409);
    const [he_duplicate] = await he_query('SELECT he_id FROM he_orders WHERE he_user=? AND he_train=? AND he_date=? AND he_active=1', [he_req.he_user.he_id, he_lock.he_id, he_day], he_conn);
    he_require(!he_duplicate, '你已预订该车次', 409);
    const he_result = await he_query('INSERT INTO he_orders (he_user,he_train,he_date,he_price,he_snapshot) VALUES (?,?,?,?,?)',
      [he_req.he_user.he_id, he_lock.he_id, he_day, he_row.he_price, `${he_row.he_number} · ${he_row.he_origin} → ${he_row.he_destination} · ${he_row.he_departure}`], he_conn);
    await he_conn.commit();
    he_success(he_res, { id: he_result.insertId });
  } catch (he_error) {
    await he_conn.rollback();
    throw he_error;
  } finally { he_conn.release(); }
});
he_api.delete('/orders/:id', he_auth, async (he_req, he_res) => {
  const he_result = await he_query('UPDATE he_orders SET he_active=0 WHERE he_id=? AND he_user=? AND he_active=1', [he_req.params.id, he_req.he_user.he_id]);
  he_require(he_result.affectedRows, '可取消的订单不存在', 404);
  he_success(he_res, null);
});
he_api.get('/admin/overview', he_auth, he_admin, async (he_req, he_res) => {
  const he_counts = await he_query("SELECT '车次' AS he_label,COUNT(*) AS he_total FROM he_trains UNION ALL SELECT '车站',COUNT(*) FROM he_stations UNION ALL SELECT '公告',COUNT(*) FROM he_notices UNION ALL SELECT '有效订单',COUNT(*) FROM he_orders WHERE he_active=1");
  he_success(he_res, he_counts);
});
function he_entity(he_req) {
  const he_meta = Object.hasOwn(he_entities, he_req.params.entity) && he_entities[he_req.params.entity];
  he_require(he_meta, '后台实体不存在', 404);
  return he_meta;
}
he_api.get('/admin/:entity', he_auth, he_admin, async (he_req, he_res) => {
  const [he_table, he_columns] = he_entity(he_req);
  const he_filter = ' WHERE CONCAT_WS(\' \',' + he_columns.join(',') + ') LIKE ?';
  const he_pattern = ['%' + he_text(he_req.query.q) + '%'];
  const [{ he_total }] = await he_query('SELECT COUNT(*) AS he_total FROM ' + he_table + he_filter, he_pattern);
  const he_list = await he_query('SELECT * FROM ' + he_table + he_filter + ' ORDER BY he_id DESC LIMIT 5 OFFSET ' + ((he_page(he_req) - 1) * 5), he_pattern);
  he_success(he_res, { total: he_total, list: he_list });
});
async function he_write(he_req, he_res) {
  const [he_table, he_columns] = he_entity(he_req);
  const he_vals = he_columns.map(he_field => {
    const he_val = he_req.body[he_field];
    if (['he_from','he_to','he_capacity','he_price'].includes(he_field)) {
      he_require(he_text(String(he_val ?? '')) && Number.isFinite(Number(he_val)) && Number(he_val) >= 0 &&
        (he_field === 'he_price' ? Number(he_val) < 1000000 : Number.isInteger(Number(he_val)) && Number(he_val) <= 2147483647), '数字字段不合法');
      return Number(he_val);
    }
    const he_limits = { he_number:12, he_name:50, he_city:50, he_pinyin:80, he_title:100, he_category:16, he_stops:240 };
    const he_clean = he_text(he_val, 2000);
    he_require(he_clean && he_clean.length <= (he_limits[he_field] || 2000), '请检查字段长度');
    if (['he_departure','he_arrival'].includes(he_field)) he_require(/^([01]\d|2[0-3]):[0-5]\d$/.test(he_clean), '时间格式需为 HH:mm');
    return he_clean;
  });
  if (he_table === 'he_trains') he_require(he_vals[1] !== he_vals[2], '出发与到达车站不能相同');
  if (he_req.method === 'PUT') {
    const he_result = await he_query('UPDATE ' + he_table + ' SET ' + he_columns.map(he_col => he_col + '=?').join(',') + ' WHERE he_id=?', [...he_vals, he_req.params.id]);
    he_require(he_result.affectedRows, '记录不存在', 404);
    return he_success(he_res, { id: Number(he_req.params.id) });
  }
  const he_result = await he_query('INSERT INTO ' + he_table + ' (' + he_columns.join(',') + ') VALUES (' + he_vals.map(() => '?').join(',') + ')', he_vals);
  he_success(he_res, { id: he_result.insertId });
}
he_api.post('/admin/:entity', he_auth, he_admin, he_write);
he_api.put('/admin/:entity/:id', he_auth, he_admin, he_write);
he_api.delete('/admin/:entity/:id', he_auth, he_admin, async (he_req, he_res) => {
  const [he_table] = he_entity(he_req);
  const he_result = await he_query('DELETE FROM ' + he_table + ' WHERE he_id=?', [he_req.params.id]);
  he_require(he_result.affectedRows, '记录不存在', 404);
  he_success(he_res, null);
});
he_api.post('/dining/orders', he_auth, async (he_req, he_res) => {
  const he_day = he_date(he_req.body.date);
  he_require(he_day >= he_today(), '乘车日期已经过去');
  const he_train = he_text(he_req.body.train, 12).toUpperCase();
  he_require(/^[GDC]\d{1,4}$/.test(he_train), '请填写正确的车次号，例如 G1');
  const he_from = he_text(he_req.body.from, 50);
  const he_to = he_text(he_req.body.to, 50);
  he_require(he_from && he_to, '请填写上车站与到达站');
  const he_items = Array.isArray(he_req.body.items) ? he_req.body.items.slice(0, 12) : [];
  he_require(he_items.length, '请先选择餐食');
  const he_clean = he_items.map(he_item => {
    const he_name = he_text(he_item && he_item.name, 40);
    const he_price = Number(he_item && he_item.price);
    const he_qty = Number(he_item && he_item.qty);
    he_require(he_name, '餐食名称不完整');
    he_require(Number.isFinite(he_price) && he_price >= 0 && he_price < 10000, '餐食价格不合法');
    he_require(Number.isInteger(he_qty) && he_qty > 0 && he_qty <= 20, '餐食数量不合法');
    return { id: he_text(String(he_item.id ?? ''), 20), name: he_name, price: Number(he_price.toFixed(2)), qty: he_qty };
  });
  const he_total = Number(he_clean.reduce((he_sum, he_item) => he_sum + he_item.price * he_item.qty, 0).toFixed(2));
  he_require(he_total > 0, '餐食金额不合法');
  const he_result = await he_query('INSERT INTO he_dining_orders (he_user,he_date,he_train,he_from,he_to,he_items,he_total) VALUES (?,?,?,?,?,?,?)',
    [he_req.he_user.he_id, he_day, he_train, he_from, he_to, JSON.stringify(he_clean), he_total]);
  he_success(he_res, { id: he_result.insertId, total: he_total, count: he_clean.reduce((he_sum, he_item) => he_sum + he_item.qty, 0) });
});
he_api.get('/dining/orders', he_auth, async (he_req, he_res) => {
  const he_rows = await he_query("SELECT *,DATE_FORMAT(he_date,'%Y-%m-%d') AS he_day FROM he_dining_orders WHERE he_user=? ORDER BY he_id DESC", [he_req.he_user.he_id]);
  he_success(he_res, he_rows.map(he_row => ({ ...he_row, he_items: (() => { try { return JSON.parse(he_row.he_items); } catch { return []; } })() })));
});
function he_llmText(he_json, he_style) {
  if (he_style === 'responses') {
    const he_message = (he_json.output || []).find(he_item => he_item.type === 'message');
    if (!he_message) return '';
    return (he_message.content || []).filter(he_part => he_part.type === 'output_text').map(he_part => he_part.text).join('').trim();
  }
  return he_json.choices?.[0]?.message?.content?.trim() || '';
}
async function he_llmReply(he_question) {
  const he_style = String(process.env.LLM_API_STYLE || 'responses').toLowerCase();
  const he_base = (process.env.LLM_BASE_URL || 'https://ark.cn-beijing.volces.com/api/v3').replace(/\/$/, '');
  const he_model = process.env.LLM_MODEL || 'deepseek-v4-1-flash-economy-261017';
  const he_system = '你是课程铁路行程规划助手。使用简洁中文给出行程建议。不得编造实时余票、时刻或票价，提醒用户通过车次查询核验。';
  const he_body = he_style === 'responses'
    ? { model: he_model, instructions: he_system, max_output_tokens: 600,
        input: [{ role: 'user', content: [{ type: 'input_text', text: he_question }] }] }
    : { model: he_model, max_tokens: 450, messages: [
        { role: 'system', content: he_system }, { role: 'user', content: he_question }] };
  const he_reply = await fetch(he_base + (he_style === 'responses' ? '/responses' : '/chat/completions'), {
    method: 'POST', signal: AbortSignal.timeout(45000),
    headers: { Authorization: 'Bearer ' + process.env.LLM_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify(he_body)
  }).catch(() => null);
  he_require(he_reply?.ok, '模型暂不可用，请稍后重试', 502);
  const he_json = await he_reply.json().catch(() => null);
  he_require(he_json, '模型返回内容无法解析', 502);
  return he_llmText(he_json, he_style);
}
he_api.post('/assistant', async (he_req, he_res) => {
  const he_question = he_text(he_req.body.question, 500);
  he_require(he_question, '请输入你的出行问题');
  he_require(process.env.LLM_API_KEY, '行程助手尚未配置模型。可以先使用车次查询和出行指南。', 503);
  const he_answer = await he_llmReply(he_question);
  he_require(he_answer, '模型未返回行程建议', 502);
  he_success(he_res, { answer: he_answer });
});
