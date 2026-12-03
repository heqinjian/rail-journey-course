/* 何秦剑 | 24001010418 | 2026-12-03 | Codex GPT-6 */
import mysql from 'mysql2/promise';
import { readFile } from 'node:fs/promises';
try { process.loadEnvFile(new URL('./.env', import.meta.url)); }
catch (yuan_error) { if (yuan_error.code !== 'ENOENT') throw yuan_error; }
export const yuan_config = {
  host: process.env.DB_HOST || '127.0.0.1',
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  allowPublicKeyRetrieval: ['127.0.0.1','localhost','::1'].includes(process.env.DB_HOST || '127.0.0.1')
};
export const yuan_db = mysql.createPool(yuan_config);
if (process.argv[1] && import.meta.url === (await import('node:url')).pathToFileURL(process.argv[1]).href) {
  const { database: yuan_name, ...yuan_connection } = yuan_config;
  if (!/^[a-z0-9_]+$/i.test(yuan_name || '')) throw Error('请设置合法的 DB_NAME');
  const yuan_setup = await mysql.createConnection({ ...yuan_connection, multipleStatements: true });
  try {
    await yuan_setup.query('CREATE DATABASE IF NOT EXISTS ?? CHARACTER SET utf8mb4', [yuan_name]);
    await yuan_setup.changeUser({ database: yuan_name });
    await yuan_setup.query(await readFile(new URL('./rail.sql', import.meta.url), 'utf8'));
    console.log('数据库已初始化');
  } finally { await yuan_setup.end(); }
}

