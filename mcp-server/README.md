# AutoLitterBox Pro — OpenClaw MCP Server 配置指南 (Ubuntu / Linux / 跨平台)

本 MCP Server 支持托管运行在 **Ubuntu Linux 服务器、个人电脑或远程环境**，全权自动化运营 `https://alit.togomol.com`。

---

## 🚀 方式一：Ubuntu Linux 服务器环境配置

假设您的项目部署在 Ubuntu 目录（例如 `/var/www/auto-litter-box-affiliate` 或 `/home/ubuntu/auto-litter-box-affiliate`）：

### 1. 配置文件（`openclaw.json` 或 `claude_desktop_config.json`）

```json
{
  "mcpServers": {
    "autolitterbox": {
      "command": "npx",
      "args": [
        "ts-node",
        "/var/www/auto-litter-box-affiliate/mcp-server/src/server.ts"
      ],
      "env": {
        "STORE_BASE_URL": "https://alit.togomol.com",
        "ADMIN_PASSWORD": "admin123"
      }
    }
  }
}
```

> 💡 **提示**：若您的 Ubuntu 部署目录是 `/home/ubuntu/...`，只需将路径替换为 `/home/ubuntu/auto-litter-box-affiliate/mcp-server/src/server.ts` 即可。

---

## 🚀 方式二：远程运行模式（OpenClaw 在您本地，网站在 Ubuntu）

由于 MCP Server 内部是通过标准 HTTPS 请求与线上站点 `https://alit.togomol.com` 交互：

```json
{
  "mcpServers": {
    "autolitterbox": {
      "command": "npx",
      "args": [
        "ts-node",
        "./mcp-server/src/server.ts"
      ],
      "env": {
        "STORE_BASE_URL": "https://alit.togomol.com",
        "ADMIN_PASSWORD": "admin123"
      }
    }
  }
}
```

---

## 🚀 方式三：OpenClaw 直接加载 OpenAPI 规范（免 MCP 服务进程）

如果您使用的 OpenClaw 客户端支持直接挂载 OpenAPI：
- OpenAPI 规范在线地址：`https://alit.togomol.com/openclaw/openapi.json`
- 认证方式：`Bearer <ADMIN_PASSWORD>`（默认 `admin123`）

---

## 🛠️ 提供的 7 大自动化工具

1. `autolitter_get_store_metrics`: 获取实时销售额与待代发订单大盘。
2. `autolitter_list_orders`: 筛选检索买家订单。
3. `autolitter_source_cj_orders`: 一键向 CJ Dropshipping 官方下单采购。
4. `autolitter_update_order_tracking`: 回填物流单号并更新发货状态。
5. `autolitter_maintain_300_products`: 自动巡检失效商品，补足 300 款美区商品。
6. `autolitter_publish_seo_article`: 自动创作深度 SEO 博客并发布。
7. `autolitter_push_indexnow`: 向搜索引擎（IndexNow）秒级推送收录。

---

## 🧠 OpenClaw Skill 挂载位置

将项目中的 `skills/ecommerce-autopilot/SKILL.md` 文件放置在 OpenClaw 的技能目录下：
- **Ubuntu 路径**：`~/.openclaw/skills/ecommerce-autopilot/SKILL.md`
