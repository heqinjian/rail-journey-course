/* 何秦剑 | 24001010418 | 2026-12-03 | Codex GPT-6 */
import mysql from 'mysql2/promise';
import { readFile } from 'node:fs/promises';
try { process.loadEnvFile(new URL('./.env', import.meta.url)); }
catch (he_error) { if (he_error.code !== 'ENOENT') throw he_error; }
export const he_config = {
  host: process.env.DB_HOST || '127.0.0.1',
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  allowPublicKeyRetrieval: ['127.0.0.1','localhost','::1'].includes(process.env.DB_HOST || '127.0.0.1')
};
export const he_db = mysql.createPool(he_config);
if (process.argv[1] && import.meta.url === (await import('node:url')).pathToFileURL(process.argv[1]).href) {
  const { database: he_name, ...he_connection } = he_config;
  if (!/^[a-z0-9_]+$/i.test(he_name || '')) throw Error('请设置合法的 DB_NAME');
  const he_setup = await mysql.createConnection({ ...he_connection, multipleStatements: true });
  try {
    await he_setup.query('CREATE DATABASE IF NOT EXISTS ?? CHARACTER SET utf8mb4', [he_name]);
    await he_setup.changeUser({ database: he_name });
    await he_setup.query(await readFile(new URL('./rail.sql', import.meta.url), 'utf8'));
    console.log('数据库已初始化');
  } finally { await he_setup.end(); }
}

