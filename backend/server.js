/* 何秦剑 | 24001010418 | 2026-12-03 | Codex GPT-6 */
import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'node:url';
import { yuan_api } from './controllers.js';

const yuan_app = express();
yuan_app.disable('x-powered-by');
yuan_app.use(cors());
yuan_app.use(express.json({ limit: '24kb' }));
yuan_app.use('/api', yuan_api);
yuan_app.use('/api', (yuan_req, yuan_res) => yuan_res.status(404).json({ code: 404, msg: '接口不存在', data: null }));
yuan_app.use(express.static(fileURLToPath(new URL('../frontend/', import.meta.url))));
yuan_app.use((yuan_error, yuan_req, yuan_res, yuan_next) => {
  const yuan_conflict = ['ER_DUP_ENTRY','ER_ROW_IS_REFERENCED_2','ER_NO_REFERENCED_ROW_2'].includes(yuan_error.code);
  const yuan_status = yuan_error.status || (yuan_conflict ? 409 : 500);
  if (yuan_status === 500) console.error(yuan_error.code || yuan_error.message);
  yuan_res.status(yuan_status).json({code: yuan_status, msg: yuan_conflict ? '数据重复或存在关联记录' : yuan_status === 500 ? '服务暂不可用' : yuan_error.message, data: null});
});
yuan_app.listen(9418, () => console.log('铁路出行 http://localhost:9418'));
