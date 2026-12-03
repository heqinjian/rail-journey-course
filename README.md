# 铁旅通

《高级网页设计 I》PC 端铁路出行课程项目。原生 HTML、CSS、JavaScript 前端，Express 提供 JSON 接口并托管前端，MySQL 保存车次、车站、公告、账户与订单。车次、票价和席位均为课程演示数据。

## 本地运行

1. 安装 Node.js 22 和 MySQL 8，启动 MySQL。
2. 复制 backend/.env.example 为 backend/.env，填写已有 MySQL 账户、数据库名和私有管理员邀请码。初始化账户需有建库、建表和读写权限。
3. 在 backend 目录执行以下命令。

   ```powershell
   npm ci
   npm run db:init
   npm start
   ```

4. 打开 http://localhost:9418/。后台注册入口在页脚，需要自己配置的邀请码。
5. 可先查询北京南至上海虹桥，两地均有去程和返程数据。订单会消耗所选日期的余票，取消后恢复。

## 页面和交互

前台 9 页：首页、车票列表、车次详情、登录、注册、个人中心、我的订单、出行指南、行程助手。后台独立 3 页。首页复用已有的本地车站名、全拼、简拼数据，并加入单程与往返、常用查询、订单捷径、热门路线和公告。12306 用于参考信息结构，界面采用原创视觉。

首页推荐轮播、标签切换、站点联想、出发到达交换、滚动返回顶部、搜索历史、表单校验、分页和公告筛选均使用原生 JS。卡片悬停、首页文案进入、内页进入和 Canvas 统计条均有动画。后台管理车次、车站、公告，包含搜索、分页和增删改查。

密码使用随机盐及 scrypt 派生。登录令牌可在刷新后继续使用，有效期一天，服务重启后重新登录。

## 行程助手

设置 LLM_API_KEY、LLM_BASE_URL 和 LLM_MODEL 后可接入兼容 Chat Completions 的模型服务。API 密钥留在服务端。未配置时提示服务暂不可用，本次验证了未配置分支。

[公开源码仓库](https://github.com/heqinjian/rail-journey-course) · [接口文档](backend/he_interface.md) · [数据库文档](backend/he_database.md) · [提示词记录](heqinjian_prompt.md)
