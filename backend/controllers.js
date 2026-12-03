/* 何秦剑 | 24001010418 | 2026-12-03 | Codex GPT-6 */
import { Router } from 'express';
import { randomUUID, timingSafeEqual } from 'node:crypto';
import { yuan_db } from './database.js';
import { yuan_entities, yuan_query, yuan_trainSelect, yuan_password, yuan_passwordMatches } from './models.js';

export const yuan_api = Router();
const yuan_sessions = new Map();
const yuan_success = (yuan_res, yuan_data) => yuan_res.json({ code: 0, msg: '成功', data: yuan_data });
function yuan_require(yuan_condition, yuan_msg, yuan_status = 400) {
  if (!yuan_condition) throw Object.assign(Error(yuan_msg), { status: yuan_status });
}
const yuan_text = (yuan_value, yuan_limit = 80) => typeof yuan_value === 'string' ? yuan_value.trim().slice(0, yuan_limit) : '';
const yuan_today = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Shanghai' }).format(new Date());
function yuan_date(yuan_input) {
  const yuan_value = yuan_input || yuan_today();
  yuan_require(/^\d{4}-\d{2}-\d{2}$/.test(yuan_value) && Number.isFinite(Date.parse(yuan_value)) &&
    new Date(yuan_value).toISOString().slice(0, 10) === yuan_value, '日期格式不正确');
  return yuan_value;
}
function yuan_page(yuan_req) { return Math.min(100000, Math.max(1, Number.parseInt(yuan_req.query.page) || 1)); }
async function yuan_auth(yuan_req, yuan_res, yuan_next) {
  const yuan_key = (yuan_req.get('authorization') || '').replace(/^Bearer /, '');
  const yuan_session = yuan_sessions.get(yuan_key);
  yuan_require(yuan_session?.expires > Date.now(), '请先登录', 401);
  const [yuan_user] = await yuan_query('SELECT yuan_id,yuan_username,yuan_name,yuan_role FROM yuan_users WHERE yuan_id=?', [yuan_session.id]);
  yuan_require(yuan_user, '请先登录', 401);
  yuan_req.yuan_user = yuan_user;
  yuan_req.yuan_key = yuan_key;
  yuan_next();
}
function yuan_admin(yuan_req, yuan_res, yuan_next) {
  yuan_require(yuan_req.yuan_user.yuan_role === 'admin', '需要管理员权限', 403);
  yuan_next();
}
function yuan_authResult(yuan_res, yuan_user) {
  const yuan_token = randomUUID();
  for (const [yuan_key, yuan_session] of yuan_sessions) {
    if (yuan_session.expires <= Date.now()) yuan_sessions.delete(yuan_key);
  }
  yuan_sessions.set(yuan_token, { id: yuan_user.yuan_id, expires: Date.now() + 86400000 });
  const { yuan_password: yuan_ignored, ...yuan_safe } = yuan_user;
  yuan_success(yuan_res, { token: yuan_token, user: yuan_safe });
}
yuan_api.post(['/auth/register','/admin/register'], async (yuan_req, yuan_res) => {
  const { username: yuan_username, password: yuan_secret, name: yuan_name, invite: yuan_invite } = yuan_req.body;
  yuan_require(typeof yuan_username === 'string' && /^[a-zA-Z0-9_]{3,40}$/.test(yuan_username), '账号需为 3～40 位英文字母、数字或下划线');
  yuan_require(typeof yuan_secret === 'string' && yuan_secret.length >= 8 && yuan_secret.length <= 72, '密码需为 8～72 个字符');
  yuan_require(yuan_text(yuan_name, 50), '请输入昵称');
  const yuan_isAdmin = yuan_req.path.startsWith('/admin');
  if (yuan_isAdmin) {
    const yuan_expected = Buffer.from(process.env.ADMIN_INVITE || '');
    const yuan_given = Buffer.from(yuan_text(yuan_invite, 200));
    yuan_require(yuan_expected.length && yuan_expected.length === yuan_given.length && timingSafeEqual(yuan_expected, yuan_given), '邀请码无效', 403);
  }
  const yuan_role = yuan_isAdmin ? 'admin' : 'user';
  const yuan_created = await yuan_query('INSERT INTO yuan_users (yuan_username,yuan_password,yuan_name,yuan_role) VALUES (?,?,?,?)',
    [yuan_username, yuan_password(yuan_secret), yuan_text(yuan_name, 50), yuan_role]);
  yuan_authResult(yuan_res, { yuan_id: yuan_created.insertId, yuan_username, yuan_name: yuan_text(yuan_name, 50), yuan_role });
});
yuan_api.post(['/auth/login','/admin/login'], async (yuan_req, yuan_res) => {
  const [yuan_user] = await yuan_query('SELECT * FROM yuan_users WHERE yuan_username=?', [yuan_text(yuan_req.body.username, 40)]);
  const yuan_secret = yuan_text(yuan_req.body.password, 72);
  yuan_require(yuan_user && yuan_passwordMatches(yuan_req.body.password?.length === yuan_secret.length ? yuan_secret : String(yuan_req.body.password || '').slice(0, 72), yuan_user.yuan_password), '账号或密码错误', 401);
  if (yuan_req.path.startsWith('/admin')) yuan_require(yuan_user.yuan_role === 'admin', '需要管理员权限', 403);
  yuan_authResult(yuan_res, yuan_user);
});
yuan_api.post('/auth/logout', yuan_auth, (yuan_req, yuan_res) => {
  yuan_sessions.delete(yuan_req.yuan_key);
  yuan_success(yuan_res, null);
});
yuan_api.get('/me', yuan_auth, (yuan_req, yuan_res) => yuan_success(yuan_res, yuan_req.yuan_user));
yuan_api.patch('/me', yuan_auth, async (yuan_req, yuan_res) => {
  const yuan_name = yuan_text(yuan_req.body.name, 50);
  yuan_require(yuan_name, '请输入昵称');
  await yuan_query('UPDATE yuan_users SET yuan_name=? WHERE yuan_id=?', [yuan_name, yuan_req.yuan_user.yuan_id]);
  yuan_success(yuan_res, { ...yuan_req.yuan_user, yuan_name });
});
yuan_api.get('/stations', async (yuan_req, yuan_res) => yuan_success(yuan_res, await yuan_query('SELECT * FROM yuan_stations ORDER BY yuan_id')));
async function yuan_trains(yuan_req, yuan_res) {
  const yuan_q = yuan_req.query;
  const yuan_kw = '%' + yuan_text(yuan_q.q) + '%';
  const yuan_sql = ' WHERE (f.yuan_name LIKE ? OR f.yuan_city LIKE ?) AND (g.yuan_name LIKE ? OR g.yuan_city LIKE ?) AND (t.yuan_number LIKE ? OR f.yuan_name LIKE ? OR g.yuan_name LIKE ?) AND (?=0 OR LEFT(t.yuan_number,1) IN (\'G\',\'D\',\'C\'))';
  const yuan_from = '%' + yuan_text(yuan_q.from) + '%';
  const yuan_to = '%' + yuan_text(yuan_q.to) + '%';
  const yuan_rows = await yuan_query(yuan_trainSelect + yuan_sql + ' ORDER BY t.yuan_departure', [
    yuan_date(yuan_q.date), yuan_from, yuan_from, yuan_to, yuan_to, yuan_kw, yuan_kw, yuan_kw, Number(yuan_q.fast === '1')
  ]);
  const yuan_index = (yuan_page(yuan_req) - 1) * 6;
  yuan_success(yuan_res, { total: yuan_rows.length, list: yuan_rows.slice(yuan_index, yuan_index + 6) });
}
yuan_api.get(['/trains','/trains/search'], yuan_trains);
yuan_api.get('/trains/:id', async (yuan_req, yuan_res) => {
  const [yuan_row] = await yuan_query(yuan_trainSelect + ' WHERE t.yuan_id=?', [yuan_date(yuan_req.query.date), yuan_req.params.id]);
  yuan_require(yuan_row, '没有找到车次', 404);
  yuan_success(yuan_res, yuan_row);
});
yuan_api.get('/notices', async (yuan_req, yuan_res) => yuan_success(yuan_res, await yuan_query('SELECT * FROM yuan_notices ORDER BY yuan_id')));
yuan_api.get('/orders', yuan_auth, async (yuan_req, yuan_res) => {
  yuan_success(yuan_res, await yuan_query("SELECT *,DATE_FORMAT(yuan_date,'%Y-%m-%d') AS yuan_date FROM yuan_orders WHERE yuan_user=? ORDER BY yuan_id DESC", [yuan_req.yuan_user.yuan_id]));
});
yuan_api.post('/orders', yuan_auth, async (yuan_req, yuan_res) => {
  const yuan_day = yuan_date(yuan_req.body.date);
  yuan_require(yuan_day >= yuan_today(), '乘车日期已经过去');
  const yuan_conn = await yuan_db.getConnection();
  try {
    await yuan_conn.beginTransaction();
    const [yuan_lock] = await yuan_query('SELECT yuan_id FROM yuan_trains WHERE yuan_id=? FOR UPDATE', [yuan_req.body.train ?? null], yuan_conn);
    yuan_require(yuan_lock, '没有找到车次', 404);
    const [yuan_row] = await yuan_query(yuan_trainSelect + ' WHERE t.yuan_id=?', [yuan_day, yuan_lock.yuan_id], yuan_conn);
    yuan_require(yuan_row.yuan_remaining > 0, '当前车次没有余票', 409);
    const [yuan_duplicate] = await yuan_query('SELECT yuan_id FROM yuan_orders WHERE yuan_user=? AND yuan_train=? AND yuan_date=? AND yuan_active=1', [yuan_req.yuan_user.yuan_id, yuan_lock.yuan_id, yuan_day], yuan_conn);
    yuan_require(!yuan_duplicate, '你已预订该车次', 409);
    const yuan_result = await yuan_query('INSERT INTO yuan_orders (yuan_user,yuan_train,yuan_date,yuan_price,yuan_snapshot) VALUES (?,?,?,?,?)',
      [yuan_req.yuan_user.yuan_id, yuan_lock.yuan_id, yuan_day, yuan_row.yuan_price, `${yuan_row.yuan_number} · ${yuan_row.yuan_origin} → ${yuan_row.yuan_destination} · ${yuan_row.yuan_departure}`], yuan_conn);
    await yuan_conn.commit();
    yuan_success(yuan_res, { id: yuan_result.insertId });
  } catch (yuan_error) {
    await yuan_conn.rollback();
    throw yuan_error;
  } finally { yuan_conn.release(); }
});
yuan_api.delete('/orders/:id', yuan_auth, async (yuan_req, yuan_res) => {
  const yuan_result = await yuan_query('UPDATE yuan_orders SET yuan_active=0 WHERE yuan_id=? AND yuan_user=? AND yuan_active=1', [yuan_req.params.id, yuan_req.yuan_user.yuan_id]);
  yuan_require(yuan_result.affectedRows, '可取消的订单不存在', 404);
  yuan_success(yuan_res, null);
});
yuan_api.get('/admin/overview', yuan_auth, yuan_admin, async (yuan_req, yuan_res) => {
  const yuan_counts = await yuan_query("SELECT '车次' AS yuan_label,COUNT(*) AS yuan_total FROM yuan_trains UNION ALL SELECT '车站',COUNT(*) FROM yuan_stations UNION ALL SELECT '公告',COUNT(*) FROM yuan_notices UNION ALL SELECT '有效订单',COUNT(*) FROM yuan_orders WHERE yuan_active=1");
  yuan_success(yuan_res, yuan_counts);
});
function yuan_entity(yuan_req) {
  const yuan_meta = Object.hasOwn(yuan_entities, yuan_req.params.entity) && yuan_entities[yuan_req.params.entity];
  yuan_require(yuan_meta, '后台实体不存在', 404);
  return yuan_meta;
}
yuan_api.get('/admin/:entity', yuan_auth, yuan_admin, async (yuan_req, yuan_res) => {
  const [yuan_table, yuan_columns] = yuan_entity(yuan_req);
  const yuan_filter = ' WHERE CONCAT_WS(\' \',' + yuan_columns.join(',') + ') LIKE ?';
  const yuan_pattern = ['%' + yuan_text(yuan_req.query.q) + '%'];
  const [{ yuan_total }] = await yuan_query('SELECT COUNT(*) AS yuan_total FROM ' + yuan_table + yuan_filter, yuan_pattern);
  const yuan_list = await yuan_query('SELECT * FROM ' + yuan_table + yuan_filter + ' ORDER BY yuan_id DESC LIMIT 5 OFFSET ' + ((yuan_page(yuan_req) - 1) * 5), yuan_pattern);
  yuan_success(yuan_res, { total: yuan_total, list: yuan_list });
});
async function yuan_write(yuan_req, yuan_res) {
  const [yuan_table, yuan_columns] = yuan_entity(yuan_req);
  const yuan_vals = yuan_columns.map(yuan_field => {
    const yuan_val = yuan_req.body[yuan_field];
    if (['yuan_from','yuan_to','yuan_capacity','yuan_price'].includes(yuan_field)) {
      yuan_require(yuan_text(String(yuan_val ?? '')) && Number.isFinite(Number(yuan_val)) && Number(yuan_val) >= 0 &&
        (yuan_field === 'yuan_price' ? Number(yuan_val) < 1000000 : Number.isInteger(Number(yuan_val)) && Number(yuan_val) <= 2147483647), '数字字段不合法');
      return Number(yuan_val);
    }
    const yuan_limits = { yuan_number:12, yuan_name:50, yuan_city:50, yuan_pinyin:80, yuan_title:100, yuan_category:16, yuan_stops:240 };
    const yuan_clean = yuan_text(yuan_val, 2000);
    yuan_require(yuan_clean && yuan_clean.length <= (yuan_limits[yuan_field] || 2000), '请检查字段长度');
    if (['yuan_departure','yuan_arrival'].includes(yuan_field)) yuan_require(/^([01]\d|2[0-3]):[0-5]\d$/.test(yuan_clean), '时间格式需为 HH:mm');
    return yuan_clean;
  });
  if (yuan_table === 'yuan_trains') yuan_require(yuan_vals[1] !== yuan_vals[2], '出发与到达车站不能相同');
  if (yuan_req.method === 'PUT') {
    const yuan_result = await yuan_query('UPDATE ' + yuan_table + ' SET ' + yuan_columns.map(yuan_col => yuan_col + '=?').join(',') + ' WHERE yuan_id=?', [...yuan_vals, yuan_req.params.id]);
    yuan_require(yuan_result.affectedRows, '记录不存在', 404);
    return yuan_success(yuan_res, { id: Number(yuan_req.params.id) });
  }
  const yuan_result = await yuan_query('INSERT INTO ' + yuan_table + ' (' + yuan_columns.join(',') + ') VALUES (' + yuan_vals.map(() => '?').join(',') + ')', yuan_vals);
  yuan_success(yuan_res, { id: yuan_result.insertId });
}
yuan_api.post('/admin/:entity', yuan_auth, yuan_admin, yuan_write);
yuan_api.put('/admin/:entity/:id', yuan_auth, yuan_admin, yuan_write);
yuan_api.delete('/admin/:entity/:id', yuan_auth, yuan_admin, async (yuan_req, yuan_res) => {
  const [yuan_table] = yuan_entity(yuan_req);
  const yuan_result = await yuan_query('DELETE FROM ' + yuan_table + ' WHERE yuan_id=?', [yuan_req.params.id]);
  yuan_require(yuan_result.affectedRows, '记录不存在', 404);
  yuan_success(yuan_res, null);
});
yuan_api.post('/assistant', async (yuan_req, yuan_res) => {
  const yuan_question = yuan_text(yuan_req.body.question, 500);
  yuan_require(yuan_question, '请输入你的出行问题');
  yuan_require(process.env.LLM_API_KEY, '行程助手尚未配置模型。可以先使用车次查询和出行指南。', 503);
  const yuan_reply = await fetch((process.env.LLM_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/,'') + '/chat/completions', {
    method: 'POST', signal: AbortSignal.timeout(25000),
    headers: { Authorization: 'Bearer ' + process.env.LLM_API_KEY, 'Content-Type':'application/json' },
    body: JSON.stringify({ model: process.env.LLM_MODEL || 'gpt-4.1-mini', max_tokens: 450, messages: [
      { role:'system', content:'你是课程铁路行程规划助手。使用简洁中文给出行程建议。不得编造实时余票、时刻或票价，提醒用户通过车次查询核验。' },
      { role:'user', content:yuan_question }
    ] })
  }).catch(() => null);
  yuan_require(yuan_reply?.ok, '模型暂不可用，请稍后重试', 502);
  const yuan_answer = (await yuan_reply.json()).choices?.[0]?.message?.content;
  yuan_require(yuan_answer, '模型未返回行程建议', 502);
  yuan_success(yuan_res, { answer: yuan_answer });
});
