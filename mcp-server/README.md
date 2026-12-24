# AutoLitterBox Pro — OpenClaw MCP Server & Skills 配置指南

本套件支持通过 **OpenClaw CLI、MCP JSON-RPC 与 GitHub 仓库** 直接一键安装并托管 `https://alit.togomol.com`。

---

## 🚀 1. OpenClaw CLI 一键安装 Skill（两种标准语法）

OpenClaw CLI 规范要求使用 `openclaw skills install <source>`（注意是复数 `skills`）：

### 选项 A：本地目录安装（在项目根目录或 Ubuntu 服务器上）
```bash
openclaw skills install ./skills/ecommerce-autopilot
```
或使用绝对路径：
```bash
openclaw skills install /var/www/auto-litter-box-affiliate/skills/ecommerce-autopilot
```

### 选项 B：Git 远程仓库直接安装（任意机器上）
```bash
openclaw skills install git:jasonyy2018/auto-litter-box-affiliate
```

---

## 🔌 2. OpenClaw MCP Server 配置（工具层）

在您的 `openclaw.json`（或 `~/.openclaw/config.json`）中添加 MCP 原生端点：

```json
{
  "mcpServers": {
    "autolitterbox": {
      "url": "https://alit.togomol.com/api/mcp",
      "headers": {
        "Authorization": "Bearer YOUR_ADMIN_PASSWORD"
      }
    }
  }
}
```

---

## 🛠️ 提供的 7 大自动化工具

1. `autolitter_get_store_metrics`: 获取实时销售额与待代发订单大盘。
2. `autolitter_list_orders`: 筛选检索买家订单。
3. `autolitter_source_cj_orders`: 一键向 CJ Dropshipping 官方下单采购。
4. `autolitter_update_order_tracking`: 回填物流单号并更新发货状态。
5. `autolitter_maintain_300_products`: 自动巡检失效商品，补足 300 款美区商品。
6. `autolitter_publish_seo_article`: 自动创作深度 SEO 博客并发布。
7. `autolitter_push_indexnow`: 向搜索引擎（IndexNow）秒级推送收录。

> 将 `YOUR_ADMIN_PASSWORD` 替换为服务器 `.env` 中的 `ADMIN_PASSWORD`。
