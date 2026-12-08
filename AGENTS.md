# 项目规则
使用 UTF-8。前端位于 frontend，使用原生 HTML、CSS、JavaScript，图片和图标随源码分发。后端位于 backend，使用 Express、MySQL 与 MVC 分层，固定端口 9418。API 统一使用 /api/ 前缀及 code、msg、data 响应结构。自定义 CSS 类、JavaScript 业务变量和函数、数据库表和字段使用 he_ 前缀。源码文件头记录作者、学号、日期与 AI 工具。数据库凭据使用 backend/.env，禁止提交。变更时追加维护提示词、接口与数据库记录。

## 命名约定
- 业务 CSS 类、脚本变量/函数、数据库表与字段统一以 he_ 开头，界面文案使用中文。
- 接口路径使用小写英文与复数资源名，例如 /api/trains、/api/admin/notices。
- 页面文件使用英文小写，例如 index.html、list.html、admin.html。

## 目录约定
- frontend/css 放自定义与官网本地样式；frontend/js 放公共脚本与页面脚本；frontend/images、frontend/fonts 放本地图片和图标字体。
- frontend/otn 单独保存登录、注册页复刻所需的官方样式、字体与图片。
- backend 放 server.js、controllers.js、models.js、database.js 与 rail.sql；接口、数据库说明放 backend 根目录，并按学号-姓名在项目根目录保留提交副本。

## 代码风格
- JavaScript 使用 2 空格缩进、单引号、分号结尾，异步流程使用 async/await，DOM 操作先判空。
- CSS 使用小写属性与短横线类名之外，业务类名保持 he_ 前缀；颜色集中在 :root 变量。
- 每个源码文件首行写姓名、学号、日期与 AI 工具，禁止提交 node_modules 与 .env。
