-- 何秦剑 | 24001010418 | 2026-12-03 | Codex GPT-6
CREATE TABLE IF NOT EXISTS yuan_stations (
 yuan_id INT AUTO_INCREMENT PRIMARY KEY, yuan_name VARCHAR(50) NOT NULL UNIQUE,
 yuan_city VARCHAR(50) NOT NULL, yuan_pinyin VARCHAR(80) NOT NULL
);
CREATE TABLE IF NOT EXISTS yuan_trains (
 yuan_id INT AUTO_INCREMENT PRIMARY KEY, yuan_number VARCHAR(12) NOT NULL UNIQUE,
 yuan_from INT NOT NULL, yuan_to INT NOT NULL, yuan_departure CHAR(5) NOT NULL,
 yuan_arrival CHAR(5) NOT NULL, yuan_price DECIMAL(8,2) UNSIGNED NOT NULL,
 yuan_capacity INT UNSIGNED NOT NULL, yuan_stops VARCHAR(240) NOT NULL,
 FOREIGN KEY (yuan_from) REFERENCES yuan_stations(yuan_id),
 FOREIGN KEY (yuan_to) REFERENCES yuan_stations(yuan_id)
);
CREATE TABLE IF NOT EXISTS yuan_notices (
 yuan_id INT AUTO_INCREMENT PRIMARY KEY, yuan_title VARCHAR(100) NOT NULL,
 yuan_body TEXT NOT NULL, yuan_category VARCHAR(16) NOT NULL
);
CREATE TABLE IF NOT EXISTS yuan_users (
 yuan_id INT AUTO_INCREMENT PRIMARY KEY, yuan_username VARCHAR(40) NOT NULL UNIQUE,
 yuan_password VARCHAR(160) NOT NULL, yuan_name VARCHAR(50) NOT NULL,
 yuan_role ENUM('user','admin') NOT NULL DEFAULT 'user'
);
CREATE TABLE IF NOT EXISTS yuan_orders (
 yuan_id INT AUTO_INCREMENT PRIMARY KEY, yuan_user INT NOT NULL, yuan_train INT NOT NULL,
 yuan_date DATE NOT NULL, yuan_active TINYINT NOT NULL DEFAULT 1,
 yuan_price DECIMAL(8,2) NOT NULL, yuan_snapshot VARCHAR(220) NOT NULL,
 FOREIGN KEY (yuan_user) REFERENCES yuan_users(yuan_id),
 FOREIGN KEY (yuan_train) REFERENCES yuan_trains(yuan_id), INDEX (yuan_train,yuan_date,yuan_active)
);
INSERT IGNORE INTO yuan_stations VALUES
 (1,'北京南','北京','beijingnan'),(2,'上海虹桥','上海','shanghaihongqiao'),
 (3,'大连北','大连','dalianbei'),(4,'沈阳北','沈阳','shenyangbei'),
 (5,'杭州东','杭州','hangzhoudong'),(6,'南京南','南京','nanjingnan'),
 (7,'广州南','广州','guangzhounan'),(8,'深圳北','深圳','shenzhenbei');
INSERT IGNORE INTO yuan_trains VALUES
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
INSERT IGNORE INTO yuan_notices VALUES
 (1,'购票前如何查询车次？','在查票页填写出发站、到达站和出发日期，也可以直接输入车次号。','购票'),
 (2,'模拟订单如何取消？','登录后进入我的订单，找到已预订的订单并点击取消。','订单'),
 (3,'建议提前到达车站','给安检和检票留出时间。实际乘车请查看车站公告与车票信息。','乘车'),
 (4,'城际短途出行','同一城市可能拥有多个车站，出发前请核对车票上的站名。','乘车'),
 (5,'往返行程查询','首页选择往返，并填写返程日期。结果页会分别显示去程和返程。','购票'),
 (6,'余票如何计算？','本项目从每日预设席位中扣除仍有效的模拟订单。','购票'),
 (7,'行程助手服务说明','配置大模型后，可根据行程和偏好生成出行规划。','服务'),
 (8,'课程演示数据说明','本站车次、价格、席位均为课程测试数据。','服务');
