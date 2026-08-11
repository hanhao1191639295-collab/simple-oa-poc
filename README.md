# 简易 OA POC

这是一个用于本机开发验证的最小 OA 示例，只有两个页面：

- 工作台：查看请假总数和不同状态的数量。
- 请假管理：新增请假申请，并进行通过或驳回操作。

项目没有登录、权限和组织架构功能。后端使用 FastAPI、SQLite 和 uv，前端使用 React、Vite 和 JavaScript。

## 第一次运行

先打开一个普通 PowerShell，启动后端：

```powershell
cd D:\ProjectDevelopment\develop-text\backend
uv sync
uv run uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

再打开第二个普通 PowerShell，启动前端：

```powershell
cd D:\ProjectDevelopment\develop-text\frontend
npm install
npm run dev
```

浏览器访问：<http://127.0.0.1:5173>

首次启动时，SQLite 数据库会自动创建，并加入 3 条演示数据。

## 停止服务

使用完毕后，需要分别停止前端和后端服务：

1. 切换到正在运行后端的 PowerShell 窗口，按 `Ctrl + C`。
2. 切换到正在运行前端的 PowerShell 窗口，按 `Ctrl + C`。

看到 PowerShell 重新出现类似 `PS D:\...>` 的命令提示符，就表示该服务已经停止。服务停止后可以直接关闭这两个 PowerShell 窗口。

不要直接结束整个 VS Code 或强制关闭电脑；优先使用 `Ctrl + C`，这样服务可以正常退出并释放 `8000` 和 `5173` 端口。

## 以后再次运行

仍然分别执行上面的两个启动命令即可。通常不需要重复执行 `uv sync` 和 `npm install`；只有依赖发生变化时才需要重新执行。

## 在同一局域网内临时分享

如果同事与您的电脑连接同一个公司网络或同一个 Wi-Fi，可以临时访问您电脑上运行的系统。

后端仍然按照正常方式启动，不需要对局域网开放：

```powershell
cd D:\ProjectDevelopment\develop-text\backend
uv run uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

前端如果已经启动，先按 `Ctrl + C` 停止，然后执行：

```powershell
cd D:\ProjectDevelopment\develop-text\frontend
npm run dev -- --host 0.0.0.0
```

启动后，终端通常会显示类似下面的地址：

```text
Local:   http://127.0.0.1:5173/
Network: http://192.168.1.25:5173/
```

把 `Network` 后面的完整地址发给同事。同事只能在与您电脑相同的局域网内访问。

如果没有看到正确的局域网地址，可以在 PowerShell 中执行：

```powershell
ipconfig
```

在当前使用的无线网卡或以太网网卡下面找到“IPv4 地址”。如果 Windows 弹出防火墙提示，只允许 Node.js 访问“专用网络”，不要开放“公用网络”。

演示结束后，在前端和后端的 PowerShell 窗口中分别按 `Ctrl + C`。服务停止后，其他电脑将不能继续访问。

当前 POC 没有登录和权限控制，知道地址的人都可以查看和修改演示数据。只应在可信的公司局域网内临时演示，不要录入真实客户数据，不要在路由器上开放公网端口，也不要直接公开到互联网。

## 给客户发送单个 HTML 演示文件

不方便启动前后端服务时，可以把下面这个文件单独发送给客户：

```text
D:\ProjectDevelopment\develop-text\deliverables\简易OA-客户演示.html
```

客户把文件保存到电脑后，直接双击，用 Chrome、Edge 等现代浏览器打开即可，不需要安装 Python、Node.js，也不需要联网。

这个文件把 HTML 页面结构、CSS 样式、JavaScript 交互和模拟数据全部放在一个文件中，支持：

- 工作台和请假管理页面切换。
- 新增模拟请假申请。
- 对待审批申请执行通过或驳回。
- 使用浏览器本地存储保存当前电脑上的演示数据。
- 使用“恢复初始演示数据”按钮清除操作结果并恢复初始状态。

这是纯前端交互样稿，不连接 FastAPI 后端和 SQLite 数据库，不支持多人共享、真实登录、权限或正式数据保存。不同客户电脑上的数据互不影响。发送给客户前不要在文件中加入真实客户资料、账号、密钥或敏感数据。

不要把 `frontend/dist/index.html` 单独发送给客户；它还依赖其他资源文件和后端接口。客户离线演示应始终使用 `deliverables` 目录中的独立 HTML 文件。

## 检查项目

后端测试：

```powershell
cd D:\ProjectDevelopment\develop-text\backend
uv run pytest -q
```

前端检查：

```powershell
cd D:\ProjectDevelopment\develop-text\frontend
npm run lint
npm run build
```

## 主要目录

- `backend/app/main.py`：后端接口和 SQLite 数据访问。
- `backend/tests/`：后端自动化测试。
- `frontend/src/`：前端页面和样式。
- `docs/requirements.md`：精简后的功能范围和验收条件。
- `docs/design/`：实现时使用的两张页面视觉参考图。
- `deliverables/简易OA-客户演示.html`：可直接发送给客户的单文件离线演示版。
