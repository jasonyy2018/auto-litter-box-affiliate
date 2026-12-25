# 独立站前台与后台优化路线图（2026-12）

> 目标：把 `alit.togomol.com` 从「宠物评测站 + 少量新 SKU」升级为能承接流量、显得专业、让客户长期信任与复购的头部独立站。
> 视角：业务（卖什么、怎么履约）、营销（怎么获客、转化、复购）、管理（后台能看什么、控什么）。

## 0. 现状快照（2026-12-25）

| 维度 | 现状 |
| --- | --- |
| 在售商品 | 6 个：Appliance Care 清洁片 3 个（$14.99–$21.99，US 仓）+ 猫砂盆/围栏 3 个（$28.99–$42.99，US 仓） |
| 目录 | `data/shop-products.json` 35 个（29 个 US 零库存，由每日库存监控自动隐藏） |
| 订单/订阅/评价 | 全部为 0（上线前）；无评论体系、无交易邮件通道 |
| 支付 | PayPal（create-order / capture-order，服务端重算价格与运费） |
| 物流 | CJ 运费实时报价（US 仓优先，其次 CN 仓）+ 满 $50 免邮 + 兜底 flat rate |
| 优惠 | SAVE10（10% off $29+）、SAVE15（15% off $44+）、SMARTCAT15（$15 off $150+），后台可配 |
| 分析 | Matomo 已接；GA4 / Meta / TikTok / Pinterest 为空 |
| 品牌 | 原店名 `AutoLitterBox Pro` 偏宠物、与家电养护主线冲突 → 2026-12-25 已更名为 **BrightCycle**（Home & Appliance Care Essentials） |

## 1. 诊断：信任与转化缺口

### P0 — 直接影响成交与信任（本次已修复，见第 3 节）

1. **假捆绑组件**：宠物商品页的「Frequently Bought Together」写死了两个不存在的 SKU（`bundle-liners-50`、`bundle-odor-filter-6`），加入购物车后运费报价/建单会失败 → 移除。
2. **缺货仍显示 In Stock**：商品详情的「In Stock Ready to Ship」不判断下架状态 → 修复。
3. **品牌写死且与定位冲突**：Header/Footer/Logo/首页 description 全是猫砂盆文案 → 店名、标语、描述改为后台可配并统一店铺优先的门面。
4. **没有信任页面**：无 About / Contact / Shipping / Returns / FAQ。头部 DTC 站页面必备，也是 PayPal/Google 审核与转化的基础 → 新建 5 页 + 进 sitemap。
5. **商品页无结构化数据**：缺 Product / BreadcrumbList JSON-LD（Google 富结果、购物面板）→ 补齐。
6. **OG 分享图缺失**：`/images/og-image.jpg` 404，所有社交分享无图 → 生成。
7. **多件优惠无承接**：SAVE10/SAVE15 只在公告条出现一行字；商品页没有 Bundle 选择，结算页没有自动推荐 → 三处联动。
8. **首页不能承接店铺流量**：首屏仍是「Never Scoop Cat Litter Again」评测站首屏 → 重做为店铺首页（品类入口、精选商品、优惠、信任），评测内容下沉为 Cat Corner。
9. **`/shop?category=` 不生效**：导航/外链无法直达品类 → 修复，店名导航改为店铺优先。

### P1 — 增长与履约闭环（建议下一批）

| 线 | 事项 | 说明 / 价值 |
| --- | --- | --- |
| 业务 | **交易邮件** | 目前没有任何邮件通道（无 Resend/SMTP）。订单确认、发货物流、退款通知都发不出去，是最大信任缺口。建议接 Resend（或 Postmark）+ 3 套模板，先做订单确认与发货通知。 |
| 业务 | **履约自动化** | capture 后向 CJ 下单/回填运单号、订单状态流转（PAID→PROCESSING→SHIPPED→DELIVERED）、缺货/异常告警。现在依赖 `/admin/orders` 手工处理。 |
| 业务 | **SKU 扩张** | 按 2026-12 SKU 审计优先引入：旋转拖把头 6 件装（US 96）、Jakehoe 制冰机清洁片 3 件（US 362）、Jue 意式咖啡机清洁片 100g（US 49）等；上新前用 `scripts/cj-stock-monitor.mjs --only=<pid>` 验证 US 库存。 |
| 业务 | **数据源统一** | 后台商品编辑写 Prisma（Product 表 0 行），前台读 JSON 回退；两者分叉会让「后台改了前台不变」。短期：明确 JSON 为唯一事实源；长期：迁回 DB 或后台直接改 JSON。 |
| 营销 | **评价 / UGC** | 不做假评分；上线后对已购用户发邀评邮件，带「Verified Buyer」标记，商品页与首页展示真实评价。 |
| 营销 | **订阅复购（Subscribe & Save）** | 清洁片是天然消耗品。订阅 10–15% 折扣 + 到期前提醒，是「长期依赖」的核心机制；需 PayPal 订阅/存档支付 + 订阅表 + 每次续费自动向 CJ 下单。 |
| 营销 | **弃购召回** | 邮件通道就绪后做 1 小时/24 小时两封弃购提醒；可先用优惠码钩子。 |
| 营销 | **内容 SEO 转向家电养护** | 当前 blog/guides 全是猫砂盆。新增：洗碗机/洗衣机/咖啡机/垃圾处理器除垢指南、适用机型对照、除垢频率表；内链到 SKU。 |
| 营销 | **埋点补全** | 填 GA4/Google Ads 转化 ID；Matomo 补 view_item / add_to_cart / begin_checkout / purchase 事件（购买事件已有）。 |
| 管理 | **禁用 300 款自动补足** | `/api/cron/sync-products` + 后台按钮会重新拉回 300 个宠物 SKU，与清理后的目录冲突 → 已下线（返回 410）并移除按钮。 |
| 管理 | **服务端搜索** | /shop 搜索目前只过滤当前页；品类增多后改为服务端搜索 + 关键词。 |
| 管理 | **可观测性** | 无错误监控、无 uptime 告警；库存监控日志只在 `stock-monitor.log`，后台 Dashboard 现在可看到最近一次结果。 |

### P2 — 规模化之后再考虑

- 新品牌域名（品牌已更名为 BrightCycle；当前仍使用 `alit.togomol.com`，拿到新域名后切换 `NEXT_PUBLIC_SITE_URL` 与 Cloudflare 路由）。
- 多语言 / 多币种（先聚焦美国单市场）。
- 批发/团购、礼品卡、积分。
- A/B 测试与 CRO 实验（等有真实流量后）。

## 2. 路线图（按优先级）

| 优先级 | 业务 | 营销 | 管理 |
| --- | --- | --- | --- |
| 本次完成 | 移除假捆绑、缺货状态、品类整理、信任页 | 店铺首页、商品 JSON-LD、Bundle 选择、结算自动套码、购物车优惠提示、OG 图 | 经营数据 Dashboard、库存监控可视化、下线 300 款补足、品牌/标语后台可配 |
| 下一批（P1） | 交易邮件、履约自动化、SKU 扩张、数据源统一 | 评价体系、Subscribe & Save、弃购召回、家电养护内容、GA4 | 服务端搜索、错误监控、后台订单/退款流程 |
| 之后（P2） | 多市场 | 品牌升级、联盟/KOL | 权限分级、审计 |

## 3. 本次已实施（第一批）

**前台**
- 品牌与导航：店名/标语从 `SiteSettings.store` 读取（后台可改），Logo 图标改为中性符号；导航改为店铺优先：Shop / Appliance Care / Cat Litter Boxes / Reviews ▾ / Guides / About。
- 首页重做：信任条 → 店铺 Hero（主推商品卡）→ 按品类选购 → 精选商品 → Bundle & Save（由后台优惠券自动生成）→ 为什么选择我们 → Cat Corner（评测/场景/测验下沉）→ 店铺 FAQ；补 Organization/WebSite JSON-LD。
- 新建信任页：`/about`、`/contact`、`/shipping`、`/returns`、`/faq`（含 FAQPage JSON-LD），全部进页脚与 sitemap。
- 商品页：修复缺货徽章；面包屑含品类链接；Product + BreadcrumbList JSON-LD；Appliance Care 多件 Bundle 选择（1/2/3 件，自动计算 SAVE10/SAVE15 折后价并在结算页自动套用）；预计送达日期；同品类优先的相关商品；移除虚假捆绑与通用卖点网格；信任徽章链接到政策页。
- 商店页：支持 `?category=` 直达与 URL 同步。
- 购物车抽屉：中性文案；按当前小计提示可用优惠码或「还差 $X 解锁」。
- 结算页：根据小计自动推荐最优优惠码（一键 Apply），并自动套用从商品页 Bundle 带入的优惠码。
- 品类整理：3 个在售猫用品归入 `Cat Litter Boxes & Enclosures`。
- SEO：根 metadata 描述/关键词改为店铺定位；生成 `public/images/og-image.jpg`。

**后台**
- 新增 `GET /api/admin/stats`：营收、已付订单、30 天营收/订单、客单价、订阅数、商品总数/可见数、库存监控摘要（最近检查时间、在售/缺货/低库存）。
- Dashboard 改为经营看板：营收/订单/AOV/订阅 + 商品/库存监控 + 最近订单 + 最近商品 + 快捷入口。
- 下线 `/api/cron/sync-products`（自动补足 300 款）并移除后台按钮。
- Site Settings → Store 新增 Tagline 字段。
- 品牌更名：`AutoLitterBox Pro` → **BrightCycle**（后台 `store.name`、默认设置、页眉/页脚（Bright/Cycle 双色高亮）、metadata、PayPal `brand_name`、条款/隐私、评测披露、AI 客服与内容生成提示词、RSS、llms.txt / llms-full.txt、OpenClaw 清单、OG 分享图）。

## 4. 待决策

- **品牌名**：✅ 已决策并实施（2026-12-25 更名为 **BrightCycle**，副标题 Home & Appliance Care Essentials；全站品牌、PayPal 显示名、政策页、AI 助手、feed、llms.txt、OG 图已统一）。待办：新域名与社交账号。
- **交易邮件服务商**：Resend / Postmark / 自建 SMTP，需要账号与 API Key。
- **订阅支付**：PayPal 订阅（需商家资质）还是先用提醒式复购（到期邮件提醒 + 优惠码）。
