# AutoLitterBox Pro — OpenClaw MCP Server Configuration

This package allows **OpenClaw** and any MCP-compatible AI Agent to autonomously manage and operate the entire e-commerce store.

---

## 🚀 Quick Setup

### 1. Configure OpenClaw / Claude Desktop / Antigravity

Add the following to your `openclaw.json` or `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "autolitterbox": {
      "command": "node",
      "args": [
        "c:/Users/jason/Documents/projects/auto-litter-box-affiliate/mcp-server/src/server.ts"
      ],
      "env": {
        "STORE_BASE_URL": "http://localhost:3000",
        "ADMIN_PASSWORD": "your_admin_password"
      }
    }
  }
}
```

---

## 🛠️ Provided Tools

1. `autolitter_get_store_metrics`: Real-time sales, unfulfilled orders, and store health.
2. `autolitter_list_orders`: Filter and retrieve customer orders.
3. `autolitter_source_cj_orders`: 1-Click order sourcing with CJ Dropshipping.
4. `autolitter_update_order_tracking`: Update tracking numbers and carrier info.
5. `autolitter_maintain_300_products`: Audit stock, hide discontinued items, and auto-supplement 300 US products.
6. `autolitter_publish_seo_article`: Auto-generate and publish SEO blogs with FAQ Schema.
7. `autolitter_push_indexnow`: Instant URL push to Bing, Yandex, and IndexNow.

---

## 🧠 Paired OpenClaw Skill

Place `skills/ecommerce-autopilot/SKILL.md` in your OpenClaw skills directory to give the AI Agent complete autonomous operating routines (SOPs).
