/* 何秦剑 | 24001010418 | 2026-12-03 | Codex GPT-6 */
import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'node:url';
import { he_api } from './controllers.js';

const he_app = express();
he_app.disable('x-powered-by');
he_app.use(cors());
he_app.use(express.json({ limit: '24kb' }));
he_app.use('/api', he_api);
he_app.use('/api', (he_req, he_res) => he_res.status(404).json({ code: 404, msg: '接口不存在', data: null }));
he_app.use(express.static(fileURLToPath(new URL('../frontend/', import.meta.url))));
he_app.use((he_error, he_req, he_res, he_next) => {
  const he_conflict = ['ER_DUP_ENTRY','ER_ROW_IS_REFERENCED_2','ER_NO_REFERENCED_ROW_2'].includes(he_error.code);
  const he_status = he_error.status || (he_conflict ? 409 : 500);
  if (he_status === 500) console.error(he_error.code || he_error.message);
  he_res.status(he_status).json({code: he_status, msg: he_conflict ? '数据重复或存在关联记录' : he_status === 500 ? '服务暂不可用' : he_error.message, data: null});
});
he_app.listen(9418, () => console.log('铁路出行 http://localhost:9418'));
