# 数据库说明

2026-12-03，何秦剑，24001010418，Codex GPT-6。

MySQL 8 与 utf8mb4。配置 backend/.env 后执行 npm run db:init，可按下列 SQL 创建表并插入测试数据。车站一对多车次，旅客和车次一对多订单，公告为独立实体。历史订单处于已取消状态。用户通过注册创建账号，管理员需要邀请码。重复初始化保留既有记录。六张表：he_stations、he_trains、he_notices、he_users、he_orders、he_dining_orders。

字段说明：

|表|字段|数据类型|约束与索引|说明|
|---|---|---|---|---|
|he_stations|he_id|INT|主键，自增|车站编号|
|he_stations|he_name|VARCHAR(50)|非空，唯一|车站名称|
|he_stations|he_city|VARCHAR(50)|非空|所属城市|
|he_stations|he_pinyin|VARCHAR(80)|非空|全拼与简拼词库来源|
|he_trains|he_id|INT|主键，自增|车次编号|
|he_trains|he_number|VARCHAR(12)|非空，唯一|车次号|
|he_trains|he_from / he_to|INT|非空，外键指向 he_stations.he_id|出发站与到达站|
|he_trains|he_departure / he_arrival|CHAR(5)|非空|发车与到达时刻|
|he_trains|he_price|DECIMAL(8,2)|非空，无符号|二等座票价|
|he_trains|he_capacity|INT|非空，无符号|每日席位上限|
|he_trains|he_stops|VARCHAR(240)|非空|经停站文本|
|he_notices|he_id|INT|主键，自增|公告编号|
|he_notices|he_title / he_body|VARCHAR(100) / TEXT|非空|标题与正文|
|he_notices|he_category|VARCHAR(16)|非空|购票、订单、乘车、服务分类|
|he_users|he_id|INT|主键，自增|用户编号|
|he_users|he_username|VARCHAR(40)|非空，唯一|登录名|
|he_users|he_password|VARCHAR(193)|非空|随机盐与 scrypt 派生结果，冒号分隔|
|he_users|he_name|VARCHAR(50)|非空|显示姓名|
|he_users|he_role|ENUM|非空，默认 user|user 或 admin|
|he_orders|he_id|INT|主键，自增|订单编号|
|he_orders|he_user / he_train|INT|非空，外键|下单用户与车次|
|he_orders|he_date|DATE|非空，联合索引|乘车日期|
|he_orders|he_active|TINYINT|非空，默认 1|1 有效，0 已取消|
|he_orders|he_price|DECIMAL(8,2)|非空|下单时票价|
|he_orders|he_snapshot|VARCHAR(220)|非空|车次与行程快照|
|he_dining_orders|he_id|INT|主键，自增|餐饮订单编号|
|he_dining_orders|he_user|INT|非空，外键指向 he_users.he_id|下单用户|
|he_dining_orders|he_date|DATE|非空，联合索引|乘车日期|
|he_dining_orders|he_train|VARCHAR(12)|非空|车次号|
|he_dining_orders|he_from / he_to|VARCHAR(50)|非空|上车站与到达站|
|he_dining_orders|he_items|VARCHAR(1200)|非空|餐食明细 JSON，含名称、单价、数量|
|he_dining_orders|he_total|DECIMAL(8,2)|非空|服务端按单价乘数量合计的金额|
|he_dining_orders|he_created|DATETIME|非空，默认当前时间|下单时间|

索引包括六张表的主键、车站名与车次号唯一索引、用户名唯一索引，订单表 (he_train, he_date, he_active) 联合索引用于按日核算余票，餐饮订单表 (he_user, he_date) 联合索引用于按用户与日期取单。

```sql
-- 何秦剑 | 24001010418 | 2026-12-03 | Codex GPT-6
CREATE TABLE IF NOT EXISTS he_stations (
 he_id INT AUTO_INCREMENT PRIMARY KEY, he_name VARCHAR(50) NOT NULL UNIQUE,
 he_city VARCHAR(50) NOT NULL, he_pinyin VARCHAR(80) NOT NULL
);
CREATE TABLE IF NOT EXISTS he_trains (
 he_id INT AUTO_INCREMENT PRIMARY KEY, he_number VARCHAR(12) NOT NULL UNIQUE,
 he_from INT NOT NULL, he_to INT NOT NULL, he_departure CHAR(5) NOT NULL,
 he_arrival CHAR(5) NOT NULL, he_price DECIMAL(8,2) UNSIGNED NOT NULL,
 he_capacity INT UNSIGNED NOT NULL, he_stops VARCHAR(240) NOT NULL,
 FOREIGN KEY (he_from) REFERENCES he_stations(he_id),
 FOREIGN KEY (he_to) REFERENCES he_stations(he_id)
);
CREATE TABLE IF NOT EXISTS he_notices (
 he_id INT AUTO_INCREMENT PRIMARY KEY, he_title VARCHAR(100) NOT NULL,
 he_body TEXT NOT NULL, he_category VARCHAR(16) NOT NULL
);
CREATE TABLE IF NOT EXISTS he_users (
 he_id INT AUTO_INCREMENT PRIMARY KEY, he_username VARCHAR(40) NOT NULL UNIQUE,
 he_password VARCHAR(193) NOT NULL, he_name VARCHAR(50) NOT NULL,
 he_role ENUM('user','admin') NOT NULL DEFAULT 'user'
);
ALTER TABLE he_users MODIFY he_password VARCHAR(193) NOT NULL;
CREATE TABLE IF NOT EXISTS he_orders (
 he_id INT AUTO_INCREMENT PRIMARY KEY, he_user INT NOT NULL, he_train INT NOT NULL,
 he_date DATE NOT NULL, he_active TINYINT NOT NULL DEFAULT 1,
 he_price DECIMAL(8,2) NOT NULL, he_snapshot VARCHAR(220) NOT NULL,
 FOREIGN KEY (he_user) REFERENCES he_users(he_id),
 FOREIGN KEY (he_train) REFERENCES he_trains(he_id), INDEX (he_train,he_date,he_active)
);
CREATE TABLE IF NOT EXISTS he_dining_orders (
 he_id INT AUTO_INCREMENT PRIMARY KEY, he_user INT NOT NULL,
 he_date DATE NOT NULL, he_train VARCHAR(12) NOT NULL,
 he_from VARCHAR(50) NOT NULL, he_to VARCHAR(50) NOT NULL,
 he_items VARCHAR(1200) NOT NULL, he_total DECIMAL(8,2) NOT NULL,
 he_created DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY (he_user) REFERENCES he_users(he_id), INDEX (he_user,he_date)
);
INSERT IGNORE INTO he_stations VALUES
 (1,'北京南','北京','beijingnan'),(2,'上海虹桥','上海','shanghaihongqiao'),
 (3,'大连北','大连','dalianbei'),(4,'沈阳北','沈阳','shenyangbei'),
 (5,'杭州东','杭州','hangzhoudong'),(6,'南京南','南京','nanjingnan'),
 (7,'广州南','广州','guangzhounan'),(8,'深圳北','深圳','shenzhenbei');
INSERT IGNORE INTO he_trains VALUES
 (1,'G1',1,2,'09:00','13:29',553,48,'北京南、济南西、南京南、上海虹桥'),
 (2,'G3',1,2,'14:00','18:36',553,36,'北京南、济南西、南京南、上海虹桥'),
 (3,'G2',2,1,'09:00','13:29',553,40,'上海虹桥、南京南、济南西、北京南'),
 (4,'G8015',3,4,'10:21','12:16',175,56,'大连北、普湾、营口东、沈阳北'),
 (5,'G7567',2,5,'10:12','11:01',73,32,'上海虹桥、嘉兴南、杭州东'),
 (6,'D2281',6,2,'08:18','10:17',104,26,'南京南、镇江、常州、苏州、上海虹桥'),
 (7,'G6201',7,8,'07:06','07:43',74.5,60,'广州南、虎门、深圳北'),
 (8,'G8020',4,3,'15:02','17:10',175,42,'沈阳北、辽阳、营口东、大连北'),
 (9,'G11',1,2,'12:00','16:41',598,24,'北京南、济南西、徐州东、上海虹桥'),
 (10,'D5',1,2,'18:10','23:05',488,12,'北京南、南京南、上海虹桥');
INSERT IGNORE INTO he_notices VALUES
 (1,'购票前如何查询车次？','在查票页填写出发站、到达站和出发日期，也可以直接输入车次号。','购票'),
 (2,'模拟订单如何取消？','登录后进入我的订单，找到已预订的订单并点击取消。','订单'),
 (3,'建议提前到达车站','给安检和检票留出时间。实际乘车请查看车站公告与车票信息。','乘车'),
 (4,'城际短途出行','同一城市可能拥有多个车站，出发前请核对车票上的站名。','乘车'),
 (5,'往返行程查询','首页选择往返，并填写返程日期。结果页会分别显示去程和返程。','购票'),
 (6,'余票如何计算？','本项目从每日预设席位中扣除仍有效的模拟订单。','购票'),
 (7,'行程助手服务说明','配置大模型后，可根据行程和偏好生成出行规划。','服务'),
 (8,'课程演示数据说明','本站车次、价格、席位均为课程测试数据。','服务');

INSERT INTO he_users (he_username,he_password,he_name) VALUES
 ('sample_rail_1','1992c906d86bd00194760a892eb657ad:28c421b6fad71b0b1004e80607d4bd73ebc10ac7644f79f349eaa118c47f08daeade45ba37294939870790cd04580b273df08a7a4ed04311ecf60bfcd4c96efe','京沪通勤'),
 ('sample_rail_2','bb0fbe2ec03901127731a0b40036fc71:bd924341f139a7f036751d23ee1da25fe90804fb835e2b136626007f8e27bec05d74e173b7764bf3ca228001d30f0d9d1c96feb65deb49781658a7002e60bbef','沪宁访客'),
 ('sample_rail_3','e769640562588edd7fe12159833ba496:487f4e7df953226968a0e120ea0a2c4821c4c711b929276a19918ea3f9516ee87d2e8744df333bdc908a791d177e8438dd18d43f3daa67ab7d9a16dd12c3a034','滨城学生'),
 ('sample_rail_4','fdc0bdbf7954ae140714b6373bf75f29:abe7c86866d3252fb9b6c96968b5f375d7cac2a335d0aeb2c855f776ef0db887105cf049cdfad36b8f5bbbbad65aae3603dcf7c377cd7fec1421fba8e5080112','沈阳旅客'),
 ('sample_rail_5','07560fb9a0ba90b3da62311d1668cdca:8b38d367455686e084799524203f3af4fc26a5be20211e111ced3df436c84a2562c14cdee9bded0fb25b17df8bcb3c6f34361e11300694d5cfc495fc7c637cd7','杭城旅客'),
 ('sample_rail_6','a70bd0a438a22f455ed9458e8da68776:b119ce860a7c6b3d359d64bc40931f083dc25f2823effd20de9d3868b5b52cf4499cc75fd17e94eba2a5ce22afc768911fa52798c885c482708b7622bc4c2c94','深广通勤'),
 ('sample_rail_7','124cf003c67f2221634dc8f8b1a7b9f5:d47ddbc097b105d0d84c2b767c84725c356d2fc283b2182106d7664487e5724337681571e98e919ea0c06d3564e0b3a72c4171b9408472b03c2618fa328ba806','南站旅客'),
 ('sample_rail_8','768529cedfebc9bc529a4f906d710fdf:2c2691e4017afc8d259a354fe0151547dd3eb04c5aebda55e2c3e7db7bf7381c197221812754d6aef988f06c2e4175d902d02b385c8d362f163f18e5edc62a23','铁路摄影') ON DUPLICATE KEY UPDATE he_password=VALUES(he_password);
INSERT INTO he_orders (he_user,he_train,he_date,he_active,he_price,he_snapshot)
SELECT u.he_id,t.he_id,'2025-10-01',0,t.he_price,CONCAT(t.he_number,' · 历史演示订单') FROM he_users u JOIN he_trains t ON t.he_id=1 WHERE u.he_username='sample_rail_1' AND NOT EXISTS (SELECT 1 FROM he_orders o WHERE o.he_user=u.he_id AND o.he_date='2025-10-01');
INSERT INTO he_orders (he_user,he_train,he_date,he_active,he_price,he_snapshot)
SELECT u.he_id,t.he_id,'2025-10-02',0,t.he_price,CONCAT(t.he_number,' · 历史演示订单') FROM he_users u JOIN he_trains t ON t.he_id=2 WHERE u.he_username='sample_rail_2' AND NOT EXISTS (SELECT 1 FROM he_orders o WHERE o.he_user=u.he_id AND o.he_date='2025-10-02');
INSERT INTO he_orders (he_user,he_train,he_date,he_active,he_price,he_snapshot)
SELECT u.he_id,t.he_id,'2025-10-03',0,t.he_price,CONCAT(t.he_number,' · 历史演示订单') FROM he_users u JOIN he_trains t ON t.he_id=3 WHERE u.he_username='sample_rail_3' AND NOT EXISTS (SELECT 1 FROM he_orders o WHERE o.he_user=u.he_id AND o.he_date='2025-10-03');
INSERT INTO he_orders (he_user,he_train,he_date,he_active,he_price,he_snapshot)
SELECT u.he_id,t.he_id,'2025-10-04',0,t.he_price,CONCAT(t.he_number,' · 历史演示订单') FROM he_users u JOIN he_trains t ON t.he_id=4 WHERE u.he_username='sample_rail_4' AND NOT EXISTS (SELECT 1 FROM he_orders o WHERE o.he_user=u.he_id AND o.he_date='2025-10-04');
INSERT INTO he_orders (he_user,he_train,he_date,he_active,he_price,he_snapshot)
SELECT u.he_id,t.he_id,'2025-10-05',0,t.he_price,CONCAT(t.he_number,' · 历史演示订单') FROM he_users u JOIN he_trains t ON t.he_id=5 WHERE u.he_username='sample_rail_5' AND NOT EXISTS (SELECT 1 FROM he_orders o WHERE o.he_user=u.he_id AND o.he_date='2025-10-05');
INSERT INTO he_orders (he_user,he_train,he_date,he_active,he_price,he_snapshot)
SELECT u.he_id,t.he_id,'2025-10-06',0,t.he_price,CONCAT(t.he_number,' · 历史演示订单') FROM he_users u JOIN he_trains t ON t.he_id=6 WHERE u.he_username='sample_rail_6' AND NOT EXISTS (SELECT 1 FROM he_orders o WHERE o.he_user=u.he_id AND o.he_date='2025-10-06');
INSERT INTO he_orders (he_user,he_train,he_date,he_active,he_price,he_snapshot)
SELECT u.he_id,t.he_id,'2025-10-07',0,t.he_price,CONCAT(t.he_number,' · 历史演示订单') FROM he_users u JOIN he_trains t ON t.he_id=7 WHERE u.he_username='sample_rail_7' AND NOT EXISTS (SELECT 1 FROM he_orders o WHERE o.he_user=u.he_id AND o.he_date='2025-10-07');
INSERT INTO he_orders (he_user,he_train,he_date,he_active,he_price,he_snapshot)
SELECT u.he_id,t.he_id,'2025-10-08',0,t.he_price,CONCAT(t.he_number,' · 历史演示订单') FROM he_users u JOIN he_trains t ON t.he_id=8 WHERE u.he_username='sample_rail_8' AND NOT EXISTS (SELECT 1 FROM he_orders o WHERE o.he_user=u.he_id AND o.he_date='2025-10-08');
```

维护记录：2026-12-03 页面重做与功能补齐，未新增数据表或字段，订单与余票逻辑保持原状。

维护记录：2026-12-03 登录/注册页重构，注册表单的证件与手机号仅做前端校验，数据库仍只保存用户名、姓名与密码。

维护记录：2026-12-07 五张表及全部字段由 yuan_ 前缀改名为 he_ 前缀，表结构与测试数据行数未变。

维护记录：2026-12-12 新增第六张表 he_dining_orders 保存餐饮预订，字段 he_user、he_date、he_train、he_from、he_to、he_items、he_total、he_created；金额与数量由后端校验后重算，前端传入的 total 不入库；he_items 存 JSON 文本，读取时解析为数组。其余五表结构与种子数据未变。
