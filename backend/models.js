/* 何秦剑 | 24001010418 | 2026-12-03 | Codex GPT-6 */
import { yuan_db } from './database.js';
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

export const yuan_entities = {
  trains: ['yuan_trains', ['yuan_number','yuan_from','yuan_to','yuan_departure','yuan_arrival','yuan_price','yuan_capacity','yuan_stops']],
  stations: ['yuan_stations', ['yuan_name','yuan_city','yuan_pinyin']],
  notices: ['yuan_notices', ['yuan_title','yuan_body','yuan_category']]
};

export async function yuan_query(yuan_sql, yuan_params = [], yuan_conn = yuan_db) {
  return (await yuan_conn.execute(yuan_sql, yuan_params))[0];
}
export function yuan_password(yuan_value, yuan_salt = randomBytes(16).toString('hex')) {
  return yuan_salt + ':' + scryptSync(yuan_value, yuan_salt, 64).toString('hex');
}
export function yuan_passwordMatches(yuan_value, yuan_hash) {
  return timingSafeEqual(Buffer.from(yuan_password(yuan_value, yuan_hash.split(':')[0])), Buffer.from(yuan_hash));
}
export const yuan_trainSelect = `SELECT t.*, f.yuan_name AS yuan_origin, g.yuan_name AS yuan_destination,
 GREATEST(0, CAST(t.yuan_capacity AS SIGNED) - (SELECT COUNT(*) FROM yuan_orders o WHERE o.yuan_train=t.yuan_id AND o.yuan_date=? AND o.yuan_active=1)) AS yuan_remaining
 FROM yuan_trains t JOIN yuan_stations f ON f.yuan_id=t.yuan_from JOIN yuan_stations g ON g.yuan_id=t.yuan_to`;
