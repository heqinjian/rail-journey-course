/* 何秦剑 | 24001010418 | 2026-12-03 | Codex GPT-6 */
import { he_db } from './database.js';
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

export const he_entities = {
  trains: ['he_trains', ['he_number','he_from','he_to','he_departure','he_arrival','he_price','he_capacity','he_stops']],
  stations: ['he_stations', ['he_name','he_city','he_pinyin']],
  notices: ['he_notices', ['he_title','he_body','he_category']]
};

export async function he_query(he_sql, he_params = [], he_conn = he_db) {
  return (await he_conn.execute(he_sql, he_params))[0];
}
export function he_password(he_value, he_salt = randomBytes(16).toString('hex')) {
  return he_salt + ':' + scryptSync(he_value, he_salt, 64).toString('hex');
}
export function he_passwordMatches(he_value, he_hash) {
  return timingSafeEqual(Buffer.from(he_password(he_value, he_hash.split(':')[0])), Buffer.from(he_hash));
}
export const he_trainSelect = `SELECT t.*, f.he_name AS he_origin, g.he_name AS he_destination,
 GREATEST(0, CAST(t.he_capacity AS SIGNED) - (SELECT COUNT(*) FROM he_orders o WHERE o.he_train=t.he_id AND o.he_date=? AND o.he_active=1)) AS he_remaining
 FROM he_trains t JOIN he_stations f ON f.he_id=t.he_from JOIN he_stations g ON g.he_id=t.he_to`;
