# 在群晖部署导演工作台云端

公网入口为 `https://your-nas.example.com:8443`。Lucky 在 TCP 8443 终止 TLS，并把同一域名的网页、API 和 WebSocket 转发到群晖的 TCP 8787。下文用 `192.168.1.20` 举例，部署时换成群晖的固定局域网 IP。

## 1. 创建 Container Manager 项目

1. 在 DSM 套件中心安装 Container Manager。在 File Station 创建 `/volume1/docker/director-cloud-server`，将本目录的 `Dockerfile`、`package.json`、`docker-compose.yml`、`src/` 和 `public/` 放入其中。同级创建可写的 `data/`。手机页面入口文件应为 `public/mobile/index.html`。
2. 打开 **Container Manager → 项目 → 新增**。项目名称填 `director-cloud`，路径选 `/docker/director-cloud-server`，来源选已有 Compose 文件或上传本目录的 `docker-compose.yml`。跳过 Web Station 门户，完成后构建并启动项目。DSM 从 Docker Hub 拉取 `node:22-alpine`，直接用 Node 启动服务。[群晖项目操作说明](https://kb.synology.com/en-id/DSM/help/ContainerManager/docker_project?version=7)
3. 在项目的容器日志中确认出现 `Director Cloud listening on port 8787`。内网打开 `http://192.168.1.20:8787/api/health`，首次启动应看到 `ok: true`、`version: "2.0.0"` 和 `initialized: false`。若宿主机端口已占用，可以在 Compose 同目录的 `.env` 设置 `PORT=8788`，重新构建并将以下后端地址的端口一起改为 8788。容器内端口始终是 8787。
4. **在开放公网入口前创建管理员。** 在可信局域网打开桌面端云协作设置，填 `http://192.168.1.20:8787`，选择初始化管理员，设置用户名和密码。再次检查健康接口，确认 `initialized` 为 `true`。首次成功初始化的账号拥有管理权。
5. 保留整个 `data/`。其中包含元数据检查点和 WAL、按哈希分目录的媒体、未传完的分块及签名密钥 `.jwt_secret`。每份数据目录只启动一个服务实例。迁移或做离线备份时先停止项目，复制完整目录，再启动项目。可通过容器环境变量 `JWT_SECRET` 指定固定密钥；切换签名密钥后已有会话需要重新登录。

## 2. 配置 DNS、端口与证书

1. 给 `your-nas.example.com` 配置 DNS。IPv4 的 A 记录指向能转发到 Lucky 的公网 IPv4 地址。IPv6 的 AAAA 记录指向 Lucky 主机可达的公网 IPv6 地址。动态地址可交给 Lucky DDNS 更新。使用支持直接访问 TCP 8443 的 DNS 解析方式。
2. IPv4 路由器端口映射设为 **外部 TCP 8443 → Lucky 主机内网 IP 的 TCP 8443**。IPv6 在路由器和主机的防火墙放行 Lucky 的 TCP 8443。如果 Lucky 以桥接网络运行，还要发布 Lucky 容器的 `8443:8443/tcp`。群晖的 8787 只需允许可信内网和 Lucky 主机访问。
3. 在 Lucky **安全相关 → SSL 证书** 申请或导入覆盖 `your-nas.example.com` 的证书及私钥。申请 ACME 证书时可以选 DNS 验证。确认证书域名和完整证书链正确。[Lucky Web 服务文档](https://www.lucky666.cn/docs/modules/web/)

## 3. 添加 Lucky HTTPS 反向代理

1. 进入 **Web服务 → Web服务规则列表 → 添加Web服务规则**。选择简易模式，名称填 `Director Cloud`，按已配置的 DNS 选择 IPv4 或 IPv6，监听端口填 `8443`，打开 TLS。
2. 添加 **Web服务子规则**。服务类型选 **反向代理**，前端域名填 `your-nas.example.com`，后端地址填 `http://192.168.1.20:8787`。前端域名字段只填域名。使用域名整站转发，保留请求路径、查询串和 Authorization 请求头。若 Lucky 与服务位于不同容器，使用从 Lucky 容器可达的群晖局域网地址。
3. 保存并启用规则。手动添加证书后重启该 Web 服务规则。Lucky 反向代理默认支持 WebSocket，同一条子规则处理 `/api/ws` 的 Upgrade 握手。Lucky 子规则的 BasicAuth 保持关闭，桌面端和手机端使用服务自己的 Bearer 认证。若启用访问日志，避免记录包含令牌的完整查询串。[Lucky WebSocket 说明](https://wanji001.lucky666.cn/docs/problemset/)
4. 使用手机蜂窝网络打开 `https://your-nas.example.com:8443/api/health` 和 `https://your-nas.example.com:8443/mobile/`。桌面端将服务器地址改为 `https://your-nas.example.com:8443`，重新登录。手机登录**同一账号**发送一条测试灵感，桌面应实时收到。在桌面端开发者工具可确认 `/api/ws` 握手状态为 101。若网页正常但实时消息未到，先检查两端的用户名以及 Lucky 是否保留了 Upgrade 和查询串。

## 运行与更新

- 本机测试用 `node --test`，直接启动用 `node src/server.js`。Node 20 及以上版本使用内置模块。默认保存到本目录的 `data/`，可用 `DATA_DIR` 改路径；`MOBILE_DIR` 可指定另一份发布好的手机静态目录。
- 手机前端的源文件位于相邻工程的 `director-mobile-app/www/`。发布新版时把该目录的内容更新至 `public/mobile/`，然后在 Container Manager 中重新构建项目。静态文件随镜像发布，用户数据使用独立的宿主机挂载目录。
- 桌面端通过系统安全存储保存令牌和 WebDAV 密码。系统安全存储不可用时，凭据退回本地用户数据文件，需要通过用户目录权限保护。使用私有 CA 或自签证书时，可在桌面端配置 `cloudConfigSet({serverUrl, caPem})` 传入 PEM 信任证书；服务端证书的域名必须与访问地址匹配。可信内网也可以显式配置 HTTP 地址。
- 桌面 WebDAV 冷备保存到已存在且可写的 WebDAV 集合。每次导出新建时间戳目录，媒体位于 `files/`，最后写入 `project.dwbackup.json`。该文件记录卡片快照、项目元数据、文件清单和可选的加密保险库。选择本地目录时使用相同布局，可直接选择百度网盘或夸克的本地同步目录。
