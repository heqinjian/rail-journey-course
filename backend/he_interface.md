# 接口说明

2026-12-03，何秦剑，24001010418，Codex GPT-6。

根地址 http://localhost:9418/api。JSON 请求带 Content-Type: application/json。需登录的接口带 Authorization: Bearer <token>。管理请求要求 admin 角色。成功格式为 {"code":0,"msg":"成功","data":...}，失败示例为 {"code":401,"msg":"请先登录","data":null}。响应列展示 data 部分。

|方法与路径|请求参数示例|响应 data 示例|
|---|---|---|
|GET /stations|无|[{"yuan_id":1,"yuan_name":"北京南","yuan_city":"北京","yuan_pinyin":"beijingnan"}]|
|GET /trains|?from=北京&to=上海&date=2026-12-20&fast=1&page=1|{"total":4,"list":[{"yuan_id":1,"yuan_number":"G1","yuan_remaining":48}]}|
|GET /trains/search|?q=G8015&page=1，可叠加车次列表筛选|{"total":1,"list":[{"yuan_id":4,"yuan_number":"G8015"}]}|
|GET /trains/:id|/trains/1?date=2026-12-20|{"yuan_id":1,"yuan_number":"G1","yuan_origin":"北京南","yuan_destination":"上海虹桥","yuan_departure":"09:00","yuan_arrival":"13:29","yuan_price":"553.00","yuan_remaining":48,"yuan_stops":"北京南、济南西、南京南、上海虹桥"}|
|GET /notices|无|[{"yuan_id":1,"yuan_title":"购票前如何查询车次？","yuan_category":"购票","yuan_body":"在查票页填写出发站…"}]|
|POST /auth/register|{"username":"demo01","name":"新旅客","password":"Example-9418"}|{"token":"UUID","user":{"yuan_id":9,"yuan_username":"demo01","yuan_name":"新旅客","yuan_role":"user"}}|
|POST /auth/login|{"username":"demo01","password":"Example-9418"}|{"token":"UUID","user":{"yuan_role":"user"}}|
|POST /auth/logout|登录，无请求体|null|
|GET /me|登录，无参数|{"yuan_id":9,"yuan_username":"demo01","yuan_name":"新旅客","yuan_role":"user"}|
|PATCH /me|登录，{"name":"铁路旅客"}|{"yuan_id":9,"yuan_username":"demo01","yuan_name":"铁路旅客","yuan_role":"user"}|
|GET /orders|登录，无参数|[{"yuan_id":9,"yuan_date":"2026-12-20","yuan_price":"553.00","yuan_active":1,"yuan_snapshot":"G1 · 北京南 → 上海虹桥 · 09:00"}]|
|POST /orders|登录，{"train":1,"date":"2026-12-20"}|{"id":9}|
|DELETE /orders/:id|登录，/orders/9|null|
|POST /admin/register|{"username":"manager01","name":"管理员","password":"Example-9418","invite":"安装时配置的邀请码"}|{"token":"UUID","user":{"yuan_role":"admin"}}|
|POST /admin/login|{"username":"manager01","password":"Example-9418"}|{"token":"UUID","user":{"yuan_role":"admin"}}|
|GET /admin/overview|管理员，无参数|[{"yuan_label":"车次","yuan_total":10}]|
|GET /admin/:entity|管理员，/admin/notices?q=购票&page=1|{"total":2,"list":[{"yuan_id":1,"yuan_title":"购票前如何查询车次？","yuan_body":"在查票页填写出发站…","yuan_category":"购票"}]}|
|POST /admin/:entity|管理员，实体名和请求体见下|{"id":9}|
|PUT /admin/:entity/:id|管理员，/admin/notices/9，字段与新增相同|{"id":9}|
|DELETE /admin/:entity/:id|管理员，/admin/notices/9|null|
|POST /assistant|{"question":"如何安排大连到沈阳的周末行程？"}|{"answer":"先确定可出发的时间，再查询大连北至沈阳北的车次。"}|

后台实体请求体示例：

- stations：{"yuan_name":"南京西","yuan_city":"南京","yuan_pinyin":"nanjingxi"}
- trains：{"yuan_number":"G102","yuan_from":1,"yuan_to":2,"yuan_departure":"08:00","yuan_arrival":"12:30","yuan_price":553,"yuan_capacity":80,"yuan_stops":"北京南、济南西、上海虹桥"}
- notices：{"yuan_title":"冬季乘车提示","yuan_body":"请留出安检时间","yuan_category":"乘车"}

车次列表每页 6 条，后台每页 5 条。日期默认为北京时间当天。票价在 JSON 中用字符串表示。401 为未登录，403 为权限不足，409 为重复、关联冲突或余票不足，503 为助手需要模型配置。
