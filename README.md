# 铁路出行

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

4. 打开 http://localhost:9418/。管理后台入口为 http://localhost:9418/admin-login.html，页脚「后台登录」同样指向该地址；注册页 /admin-register.html 需填写 backend/.env 中 `ADMIN_INVITE` 的邀请码，未配置时注册接口返回 403。
5. 可先查询北京南至上海虹桥，两地均有去程和返程数据。订单会消耗所选日期的余票，取消后恢复。

### 演示账号

| 角色 | 入口 | 账号 | 密码 |
| --- | --- | --- | --- |
| 普通用户 | /login.html | shot_demo_1203 | Demo12345678 |
| 管理员 | /admin-login.html | admin_demo | Demo12345678 |

两个账号只存在于本地演示数据库，`npm run db:init` 重建库后需按第 4 步重新注册。

## 技术架构与目录

前端为原生 HTML5、CSS3 与 ES6+ JavaScript，使用 Flex/Grid 布局，无框架和 CDN。`frontend/css/heqinjian.css` 是内页统一样式，`frontend/js/app.js` 负责内页渲染，`frontend/js/main.js` 负责官网首页交互，`frontend/js/admin.js` 负责后台。后端 `backend/server.js` 启动 Express，`controllers.js` 提供 REST 接口，`models.js` 负责查询与密码派生，`database.js` 管理连接，`rail.sql` 建表并写入演示数据。

## 页面和交互

前台 26 页：首页、车票查询、车次详情、中转换乘、计次定期票、购票预填、候补订单、我的订单、我的车票、电子发票、餐饮特产、常用查询、温馨服务、帮助中心、公告、信用信息、出行指南、行程助手、登录、注册、个人中心、我的12306、乘车人/账户、会员服务、车站引导、站车风采。后台独立 3 页（后台首页、后台登录、后台注册）。首页直接采用中国铁路12306官网的结构、样式表与图标字体，本地下载官网图片资源后离线运行：页头搜索与菜单、蓝色主导航、轮播、左侧车票/常用查询/订餐切换、单程/往返/中转换乘/退改签、站点联想、日期选择、查询历史、铁路旅游双行卡片、公告与常见问题、页脚与右侧悬浮菜单均按官网呈现。首页查询接入后端车次数据，公告来自数据库。

内页统一采用官网式顶栏、面包屑、白色蓝顶页面标题、蓝色主导航与页脚。导航按官网分为首页、车票、团购服务、会员服务、站车服务、商旅服务、出行指南、信息查询；首页 106 个官方入口在 `main.js` 的 `he_mapHref` 中逐一映射到本地功能页，不再统一跳转到个人中心或指南页。首页四张宣传大卡分别进入会员服务、餐饮·特产、铁路保险和计次·定期票；车站引导与站车风采为两个独立内容页，分别对应 `service.html?type=station` 与 `service.html?type=scenery`。车票查询提供 15 天日期条、发车时间/车次类型/车组类型/出发车站/到达车站/车次席别六类筛选，并参照官网 `queryLeftTicket` 的 16 列结果表展示商务座/特等座、优选一等座、一等座、二等座/二等包座、高级软卧、软卧/动卧一等卧、硬卧/二等卧、软座、硬座、无座、其他与备注；填写订单提供五种席别、票种、优惠、备选席别、铁路乘意险与应付金额汇总。餐饮·特产页使用中国铁路官方高铁餐食实拍图展示能量碗、盒饭与特产，并保留加入预订、购物车和模拟下单流程。常用查询覆盖时刻表、公布票价、检票口、起售时间、列车状态、代售点、客服电话、天气、正晚点与交通查询；温馨服务、帮助文章、公告、会员中心、铁路保险、站车风采、电子发票、本人车票、候补与购票预填均有独立页面。登录页复刻 `kyfw.12306.cn/otn/resources/login.html`：全幅轮播、白底登录卡、账号登录/扫码登录切换、橙色立即登录与页脚；注册页复刻 `kyfw.12306.cn/otn/regist/init`：官网账户信息表单、必填校验、密码强度条、协议勾选与橙色下一步。两页均调用本地 `/api/auth/login` 与 `/api/auth/register`，注册成功自动进入首页。后台管理车次、车站、公告，包含搜索、分页和增删改查。

密码使用随机盐及 scrypt 派生。登录令牌可在刷新后继续使用，有效期一天，服务重启后重新登录。

## 行程助手

行程助手 `POST /api/assistant` 由后端中转火山方舟（Volcengine Ark）大模型，实测模型为 `deepseek-v4-1-flash-economy-261017`。在 backend/.env 配置 `LLM_API_KEY`、`LLM_BASE_URL`（默认 `https://ark.cn-beijing.volces.com/api/v3`）、`LLM_MODEL`、`LLM_API_STYLE=responses` 后即可使用；`LLM_API_STYLE` 为 responses 时请求 `/responses`，从 `output` 中 `type` 为 `message` 的项里取 `content[].output_text`，留空或填 chat 时回退 `/chat/completions` 并读 `choices[0].message.content`。超时 45 秒，密钥只留在服务端，前端只调用本站接口。未配置密钥时接口返回 503 并提示先使用车次查询。

餐饮下单已落库：`POST /api/dining/orders` 校验车次、乘车日期、上下车站与餐食数量单价，金额由后端按单价乘数量重算后写入 `he_dining_orders`，`GET /api/dining/orders` 返回当前用户的餐饮订单。

[公开源码仓库](https://github.com/heqinjian/rail-journey-course) · [接口文档](24001010418-何秦剑-interface.md) · [数据库文档](24001010418-何秦剑-database.md) · [提示词记录](24001010418-何秦剑-prompt.md)

首页样式 `css/index_y_v50003.css`、图标字体 `fonts/iconfont.*` 与图片取自中国铁路12306官网，登录/注册页样式与图片取自 `kyfw.12306.cn/otn/resources`；餐饮实拍图取自中国铁路官方高铁餐食报道，站车照片为公开铁路实景图片，仅用于课程演示，版权归原权利人所有。

## 官网复刻（2026-12-07 本轮）

八个指定页面全部按 12306 官网真实页面重做：会员服务（`/member.html`）、餐饮·特产（`/dining.html`）、铁路保险（`/info.html?type=insurance`）、计次·定期票（`/commuter.html`）、约车服务（`/service.html?type=car`）、便民托运（`/service.html?type=luggage`）、车站引导（`/service.html?type=station`）、站车风采（`/service.html?type=scenery`）。同时按官网重做 19 类须知/规章页、4 个温馨服务表单页、帮助中心、5 个常用查询页、最新动态列表与公告正文、出行指南与信用信息。

全站页头（80px 白区 + 40px 蓝导航 `#3b99fc`）与页脚按官网实测重做；页面正文版式按各页官方实测分别实现（约车类文章页 20px/40px + 蓝色竖条，便民托运 14px/22px 无竖条，会员/餐饮/车站引导按各自子站版式）。官方图片已下载到 `frontend/images/official/` 并本地引用，未使用占位图。

- 逐页对照、仍然缺失的页面及原因：`docs/official/REPLICATION.md`
- 官网 51 个 URL 的普查清单：`docs/official/inventory.md`
- 官方 vs 本地并排对比图：`docs/official/compare/`
- 官方页面资料（DOM / 纯文本 / 整页截图 / 素材清单）：`docs/official/pages/`

## 提交物清单

按实验指导书附录 B 表 B-1 逐项对应，除演示视频由本人单独录制外均已就位。

| 序号 | 提交物 | 本项目对应文件 |
| --- | --- | --- |
| 1 | 源码包 | `24001010418-何秦剑.zip`，前后端源码与本地静态资源，已排除 node_modules、.env 与运行日志 |
| 2 | 项目说明 | `README.md`（项目概况、技术架构、本地运行步骤）与 `AGENTS.md`，均置于根目录 |
| 3 | 提示词记录 | `24001010418-何秦剑-prompt.md`，17 条，含时间、提示词全文、模型名称、产出与修改 |
| 4 | 接口文档 | `24001010418-何秦剑-interface.md`，23 个接口的路径、方法、请求参数与响应示例 |
| 5 | 数据库文档 | `24001010418-何秦剑-database.md`，6 张表的建表 SQL、字段说明与测试数据 |
| 6 | 数据库导出 | `24001010418-何秦剑.sql`，与 `backend/rail.sql` 内容一致 |
| 7 | 演示视频 | `24001010418-何秦剑.mp4`，本人出镜或配音，按本地分镜脚本录制，脚本随提交包提交、不入公开仓库 |
| 8 | 项目报告 | `24001010418-何秦剑.docx` 与 `24001010418-何秦剑.pdf`，含发布链接、官网对照与提示词记录截图 |
| 9 | 发布链接 | https://github.com/heqinjian/rail-journey-course ，已写入本 README 与报告 |

## 维护记录

- 2026-12-13：报告补「2.2.8 提交物清单」小节与九项成果物对照表；README 增加提交物清单、演示账号与后台入口说明；后台演示账号 admin_demo 建档；演示讲解稿改为本地提交材料，不纳入公开仓库。
- 2026-12-12：接通火山方舟 Responses 大模型（`/api/assistant` 服务端中转，密钥仅存 backend/.env，.env.example 同步四个 LLM 配置项）；新增 `he_dining_orders` 表与 `POST/GET /api/dining/orders`，餐饮页“去结算”由空接口改为真实下单并显示订单号与合计；首页补 viewport，登录页 favicon 指向缺失的 `otn/images/favicon.ico` 改为 `images/favicon.ico`，`frontend/otn/css` 下 7 个官方样式文件补姓名学号日期与 AI 工具文件头；接口与数据库文档同步。
- 2026-12-07（官网复刻轮）：按官网重做上述页面与页面体系，新增 `frontend/js/of/` 下 info-pages、station-services、query-pages、news、guide、credit 等模块与配套 CSS，官方素材落本地；修正页头装饰图与右侧菜单布局、页脚版权年份（2008-2027）。未新增或修改后端接口语义。
- 2026-12-07：车站引导与站车风采按官网 mormhweb 栏目复刻，左侧 34 省导航、右侧中国地图与三列车站/风采卡片，名录与配图取自官网子页并落本地；新增 station.html、scenery.html 与 of-station.css/js，未新增接口。
- 2026-12-07：按用户反馈修正首页四张宣传大卡跳转；拆分车站引导与站车风采；餐饮商品替换为官方高铁餐食实拍图；购票结果页按官网 `queryLeftTicket` 重做为 15 天日期条、六类筛选与 16 列席别表；填写订单新增五种席别、票种、优惠、乘意险与金额汇总；铁路保险页补充保障方案。

 
## 演示视频

成片 1 至 3 分钟，本人出镜或配音，保存为 `24001010418-何秦剑.mp4`。分镜与讲解词见本地提交包内的演示讲解稿，覆盖首页复刻、车票查询与下单退票、餐饮下单落库、行程助手大模型、后台登录与增删改查、仓库链接六个部分；讲解稿属个人录制材料，不随公开仓库发布。
