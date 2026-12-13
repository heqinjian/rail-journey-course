# 接口说明

2026-12-03，何秦剑，24001010418，Codex GPT-6。

根地址 http://localhost:9418/api。JSON 请求带 Content-Type: application/json。需登录的接口带 Authorization: Bearer <token>。管理请求要求 admin 角色。成功格式为 {"code":0,"msg":"成功","data":...}，失败示例为 {"code":401,"msg":"请先登录","data":null}。响应列展示 data 部分。

|方法与路径|请求参数示例|响应 data 示例|
|---|---|---|
|GET /stations|无|[{"he_id":1,"he_name":"北京南","he_city":"北京","he_pinyin":"beijingnan"}]|
|GET /trains|?from=北京&to=上海&date=2026-12-20&fast=1&page=1|{"total":4,"list":[{"he_id":1,"he_number":"G1","he_remaining":48}]}|
|GET /trains/search|?q=G8015&page=1，可叠加车次列表筛选|{"total":1,"list":[{"he_id":4,"he_number":"G8015"}]}|
|GET /trains/:id|/trains/1?date=2026-12-20|{"he_id":1,"he_number":"G1","he_origin":"北京南","he_destination":"上海虹桥","he_departure":"09:00","he_arrival":"13:29","he_price":"553.00","he_remaining":48,"he_stops":"北京南、济南西、南京南、上海虹桥"}|
|GET /notices|无|[{"he_id":1,"he_title":"购票前如何查询车次？","he_category":"购票","he_body":"在查票页填写出发站…"}]|
|POST /auth/register|{"username":"demo01","name":"新旅客","password":"Example-9418"}|{"token":"UUID","user":{"he_id":9,"he_username":"demo01","he_name":"新旅客","he_role":"user"}}|
|POST /auth/login|{"username":"demo01","password":"Example-9418"}|{"token":"UUID","user":{"he_role":"user"}}|
|POST /auth/logout|登录，无请求体|null|
|GET /me|登录，无参数|{"he_id":9,"he_username":"demo01","he_name":"新旅客","he_role":"user"}|
|PATCH /me|登录，{"name":"铁路旅客"}|{"he_id":9,"he_username":"demo01","he_name":"铁路旅客","he_role":"user"}|
|GET /orders|登录，无参数|[{"he_id":9,"he_date":"2026-12-20","he_price":"553.00","he_active":1,"he_snapshot":"G1 · 北京南 → 上海虹桥 · 09:00"}]|
|POST /orders|登录，{"train":1,"date":"2026-12-20"}|{"id":9}|
|DELETE /orders/:id|登录，/orders/9|null|
|POST /dining/orders|登录，{"date":"2026-12-20","train":"G1","from":"北京南","to":"上海虹桥","items":[{"id":"3","name":"双拼高铁盒饭","price":30,"qty":2}]}|{"id":1,"total":60,"count":2}|
|GET /dining/orders|登录，无参数|[{"he_id":1,"he_day":"2026-12-20","he_train":"G1","he_from":"北京南","he_to":"上海虹桥","he_items":[{"id":"3","name":"双拼高铁盒饭","price":30,"qty":2}],"he_total":"60.00"}]|
|POST /admin/register|{"username":"manager01","name":"管理员","password":"Example-9418","invite":"安装时配置的邀请码"}|{"token":"UUID","user":{"he_role":"admin"}}|
|POST /admin/login|{"username":"manager01","password":"Example-9418"}|{"token":"UUID","user":{"he_role":"admin"}}|
|GET /admin/overview|管理员，无参数|[{"he_label":"车次","he_total":10}]|
|GET /admin/:entity|管理员，/admin/notices?q=购票&page=1|{"total":2,"list":[{"he_id":1,"he_title":"购票前如何查询车次？","he_body":"在查票页填写出发站…","he_category":"购票"}]}|
|POST /admin/:entity|管理员，实体名和请求体见下|{"id":9}|
|PUT /admin/:entity/:id|管理员，/admin/notices/9，字段与新增相同|{"id":9}|
|DELETE /admin/:entity/:id|管理员，/admin/notices/9|null|
|POST /assistant|{"question":"如何安排大连到沈阳的周末行程？"}|{"answer":"先确定可出发的时间，再查询大连北至沈阳北的车次。"}|

后台实体请求体示例：

- stations：{"he_name":"南京西","he_city":"南京","he_pinyin":"nanjingxi"}
- trains：{"he_number":"G102","he_from":1,"he_to":2,"he_departure":"08:00","he_arrival":"12:30","he_price":553,"he_capacity":80,"he_stops":"北京南、济南西、上海虹桥"}
- notices：{"he_title":"冬季乘车提示","he_body":"请留出安检时间","he_category":"乘车"}

车次列表每页 6 条，后台每页 5 条。日期默认为北京时间当天。票价在 JSON 中用字符串表示。401 为未登录，403 为权限不足，409 为重复、关联冲突或余票不足，503 为助手需要模型配置。

## 2026-12-03 车次筛选与排序

GET /trains 和 GET /trains/search 新增可选查询参数 time、sort、available。time 可为 morning、afternoon 或 evening，sort 可为 duration 或 price，available=1 代表只保留有余票车次。筛选与排序在分页前执行。列表项增加 he_duration，单位为分钟，跨午夜按次日到达计算。

请求示例 GET /api/trains?from=北京&to=上海&time=morning&sort=duration&available=1&page=1

响应示例 {"code":0,"msg":"成功","data":{"total":1,"list":[{"he_id":1,"he_number":"G1","he_duration":269,"he_remaining":48}]}}

订单仍使用现有 GET /orders 和 DELETE /orders/:id。订单状态、乘车日期、关键词在已鉴权的订单列表上进行页面筛选。

维护记录：2026-12-03 首页与内页按 12306 官网重做，仅复用现有接口，未新增或修改接口。

维护记录：2026-12-03 登录/注册页按官网 otn 页面重做，沿用 /auth/login 与 /auth/register，未新增接口。

维护记录：2026-12-07 全项目前缀由 yuan_ 统一改为 he_，接口路径、响应结构与参数未变。
维护记录：2026-12-07 新增内页与官网入口映射，仍复用现有车次、订单、公告与账户接口，未新增或修改接口。
维护记录：2026-12-07 首页入口、餐饮图片与购票页重构仍复用 GET /trains、GET /trains/:id、POST /orders、GET /orders 等现有接口；席别价格、余票拆分与筛选展示在前端计算，未新增或修改接口。
维护记录：2026-12-07 便民托运文章页（service.html?type=luggage）按官网 hand.html 实测版式复刻（正文 14px/22px、标题 20px/34px、双表 235/805 各宽 400），正文与 69 站一览表前端静态录入；计次·定期票页（commuter.html）官网为登录门禁、未取得官方 DOM，按公开产品说明与报道重建，复用 GET /trains 测算演示价格（折扣、商务座席别、参考价格为演示测算），购买沿用现有登录态跳转，未新增或修改接口与数据库表。

维护记录：2026-12-07 车站引导（/service.html?type=station）与站车风采（/service.html?type=scenery，独立外壳 station.html/scenery.html）按官网 mormhweb/czyd_2143 与 zcfc_2548 复刻；34 个省级行政区名录与 125 条车站/风采卡片（站名、配图）在前端静态录入自官网子页，空省份保留官网空状态；未新增或修改接口与数据库表。
维护记录：2026-12-07 官网复刻轮，会员、餐饮、铁路保险、计次定期票、约车、便民托运、车站引导、站车风采八页与 19 类须知页、4 个温馨服务表单页、帮助中心、常用查询、最新动态与公告正文、出行指南、信用信息全部按官网重做，页面模块化到 frontend/js/of/（member、dining、insurance、commuter、service、luggage、station、info-pages、station-services、query-pages、news、guide、credit）；仍复用现有车次、订单、公告、账户接口，保险保单、计次票价格、表单提交均为前端演示数据，未新增或修改接口与数据库表。

## 2026-12-12 餐饮下单落库与行程助手接入大模型

新增两个需要登录的餐饮接口，金额与数量在后端按传入单价重新计算，前端传入的 total 仅作展示，不参与入库。

POST /api/dining/orders 请求示例

{"date":"2026-12-20","train":"G1","from":"北京南","to":"上海虹桥","items":[{"id":"3","name":"双拼高铁盒饭","price":30,"qty":2}]}

响应示例 {"code":0,"msg":"成功","data":{"id":1,"total":60,"count":2}}

校验规则：日期不能早于北京时间当天；车次符合 G/D/C 加 1 至 4 位数字；上车站、到达站非空；餐食 1 至 12 项，名称非空，单价 0 至 10000，数量 1 至 20；合计必须大于 0。

GET /api/dining/orders 返回当前登录用户的餐饮订单，按 he_id 倒序，he_items 以数组返回，he_day 为格式化后的乘车日期。

行程助手 POST /api/assistant 改为服务端中转火山方舟 Responses 接口：请求体 {"model":LLM_MODEL,"instructions":系统提示,"input":[{"role":"user","content":[{"type":"input_text","text":"用户问题"}]}]}，正文从 output 数组中 type 为 message 的项取 content 里 type 为 output_text 的 text。LLM_API_STYLE=responses 走 /responses，留空或 chat 时回退 /chat/completions 并读取 choices[0].message.content，两种风格共用一个解析入口。密钥只存在 backend/.env，前端仅调用本站 /api/assistant。超时 45 秒，模型不可用返回 502，未配置密钥返回 503。
