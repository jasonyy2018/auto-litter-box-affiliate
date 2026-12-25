# CJ Dropshipping 美国仓候选 SKU 核验报告（Phase 0）

- 核验日期：2026-12-25
- 数据源：CJ Dropshipping API 2.0（`/product/listV2`、`/product/query`、`/product/stock/getInventoryByPid`、`/logistic/freightCalculate`）
- 脚本：`scripts/cj-sku-audit.mjs`（可重复运行）
- 原始数据：`data/cj-sku-audit.json`（第一轮，17 个关键词）、`data/cj-sku-audit-pass2.json`（第二轮，20 个补充关键词）、`data/cj-freight-quotes.json`（美→美运费报价）

## 1. 核验方法与口径

1. 对 37 个候选关键词做 CJ 商品搜索（每个关键词取前 20–30 条，按相关度过滤后最多核验 8 个商品）。
2. 逐个商品调用 `/product/query` 取变体级成本价、重量、尺寸；调用 `/product/stock/getInventoryByPid` 取**变体 × 仓库**库存。
3. 筛选标准：`countryCode = US` 且 `totalInventory > 0`（本批美仓条目 `cjInventory > 0`、`factoryInventory = 0`，即 CJ 美仓自持库存）。
4. 对入围 SKU 调用 `/logistic/freightCalculate`（US→US，zip 90001 与 10001 各一次）取美→美运费。
5. 毛利 = 零售价 − 成本 − 运费；净利另扣 PayPal 手续费（按 3.49% + $0.30 估算，未计广告费）。
6. 零售价按美国主流平台（Amazon / Walmart）同品类公开价格带锚定，**不采用 CJ 的 "suggested price"**（该字段明显失真，例如 45g 清洁片标到 $136）。

## 2. 总体结论

- 共核验 549 个变体，**美仓有货的命中仅 53 个变体（约 9.6%）**，其余绝大多数只有中国仓（CN）库存。
- 这 53 个命中里去掉重复铺货、品类不符（整屋滤芯、椰棕花盆衬垫、猫砂盆整机等）后，**真正可用的美仓现货消费品 SKU 约 10 个**，集中在少数供应商：
  - **Jue Fish / Jakehoe（SKU 前缀 CJQX / CJJT）**：定价与市场价最接近、运费可正常报价、描述含成分与用法，属于最可信的一组；
  - **Senten（SKU 前缀 CJYS / CJST）**：美仓库存量大（3560–7252），但全部是单件 ~$13.99、包装内容不清、同一商品重复铺货 3 次，按市场价无法成立；
  - **dbjjj（CJGJ）、Vevor（CJYL）、CJFU**：少量美仓库存，个别可用。
- 结论：**美仓现货"够做首批选品，但选择面很窄"**。建议先上 2–3 款 Jue Fish / Jakehoe 耗材验证转化，同时把"美仓库存监控"做成自动化，因为除 Senten 外美仓库存深度普遍只有几十到一千多件。

## 3. 推荐 SKU（A 档：美仓现货 + 价格/毛利可成立）

| # | 商品（CJ 名称） | SKU / PID / VID | 美仓库存 | 成本 | 美→美运费 | 到岸成本 | 建议零售 | 毛利 | 扣 PayPal 净利率 | 重量 / 尺寸 |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Jue Fish Garbage Disposal Cleaner Tablets, 24 Pack（厨余粉碎机清洁片 24 片） | CJQX38615270001 / `2135668947522326529` / `2135668947618795522` | **177** | $3.61 | $5.67（USPS US to US，3–7 天） | $9.28 | **$16.99** | 45.4% | **40.1%** | 72 g / 105×40×105 mm |
| 2 | Washing Machine Drum Cleaning Tablets, 12 tablets（洗衣机内筒清洁片 12 片） | CJQX38690550001 / `2136303565572599809` / `2136303565828452354` | **669** | $3.61 | $5.67（USPS，3–7 天） | $9.28 | **$14.99** | 38.1% | **32.6%** | 181 g / 120×35×100 mm |
| 3 | Jakehoe Coffee Machine Cleaning Tablets（咖啡机清洁片 74 g） | CJQX35789830001 / `2118460334976778242` / `2118460335110995970` | **1,468** | $6.09 | $7.88（Yanwen US to US #3，2–8 天） | $13.97 | **$21.99** | 36.5% | **31.6%** | 74 g / 110×72×27 mm |
| 4 | 6 Pack Replacement Microfiber Mop Head Refill 360° Spin（旋转拖把替换布 6 片装） | CJGJ31478410001 / `2097552363392442369` / `2097552363631517698` | **96** | $15.33 | $0*（见 §5） | $15.33 | **$24.99** | 38.7% | **34.0%** | 454 g / 254×152×25 mm |
| 5 | Jakehoe Ice Maker Cleaner（制冰机清洁剂，3 件装） | CJJT238089403CX / `1924716207562600450` / `1924716207688429571` | **362**（每个变体 362） | $17.97（1 件 $9.99 / 2 件 $13.98） | $0*（见 §5） | $17.97 | **$29.99** | 40.1% | **35.6%** | 123 g / 39×39×120 mm |
| 6 | Jue Fish Espresso Machine Cleaning Tablets, 100 g（意式咖啡机清洁片 100 g） | CJQX38532880001 / `2135038763307970561` / `2135038763387662337` | 49 | $3.61 | $5.67（USPS，3–7 天） | $9.28 | $14.99 | 38.1% | 32.6% | 125 g / 49×49×92 mm |

\* 这 4 个 VID 的 `/logistic/freightCalculate`（US→US）返回 `logisticsPrice: 0`，多次换邮编/数量结果一致（不是报错）。**推测为美仓"包邮/运费已含"**，但 CJ 文档没有明确说明，首单需人工核对实际扣费。

### B 档（可做，但体验/需求需再验证）
- **Citrus Scented Garbage Disposal Cleaner Tablets, 24 Pack** — CJQX38528140001 / `2135007608990937090` / `2135007609070628865`，$4.51 + 运费 $5.67，零售 $17.99 → 净利率 ~38%；**但美仓仅 27 件**，补货不确定。
- **Whole House Water Filter Replacement Cartridge 4.5"×20"（5 个规格）** — 美仓 30–384 件，成本 $25–35，净利率 ~40%（假设 $59–79 零售）；但单件 1.9–3.9 kg、尺寸 580 mm，跨境/大件退货风险高，且不是"淋浴过滤器"，与"高频复购小件"策略不符 → 不建议作为首批。

### C 档（淘汰）
- **Senten 系列**（Home Cleaning Washing Machine Tablets US 3560 / Bathroom Cleaning Toilet Tablets US 7252 / Dishwasher Cleaning Tablets US 49 / Kitchen Cleaning Coffee Machine Tablets US 106 / Grooming Cat Litter Deodorizer Pot US 388 / Washing Machine Tub Cleaner 520g US 30）：
  - 每个 PID 单件 $13.99–18.73，包装内容与片数描述含糊（如 45 g "washing machine tablets" 卖 $13.99），CJ 建议零售价 $136–234 明显失真；
  - 同一商品由同一供应商重复铺货 3 次（PID 不同、库存数字相同）；
  - 按真实市场价（24 片 $8–21）定价没有毛利空间。**若后续要谈，只能以"批量采购价"重新议价，不能按现价上架。**
- 其余美仓命中：Air Purifier Filter（兼容特定机型 KJ420F-A35，US 30）、Humidifier Replacement Filter（实为雪茄保湿柜滤芯，US 46）、Evaporative Humidifier Filter 2-Pack（US 44，700 g）、Mop and Bucket Set（非耗材）、Cat Litter Box / Smart Cat Litter Box（整机，$90–307）、Coconut Fiber Window Box Liners（花盆衬垫，与宠物无关）、Tool Box —— 均与选品方向不符或库存过浅。

## 4. 关键词命中情况（美仓有货）

37 个关键词中，**19 个关键词至少出现 1 个美仓有货命中**，其余 **18 个关键词的美仓命中为 0**（搜索结果全部为中国仓）。

| 关键词 | 美仓有货变体 | 说明 |
|---|---|---|
| washing machine cleaning tablets | 5 | 可用：Drum Cleaning Tablets 12 片；Senten 3 个 PID 重复铺货（淘汰）；Jaysuing 45 g $9.99（淘汰，见 C 档） |
| dishwasher cleaning tablets | 2 | 仅 Senten（$13.99，淘汰） |
| coffee machine cleaning tablets | 2 | 可用：Jakehoe 74 g；Senten 1 个（淘汰） |
| toilet cleaning tablets | 3 | 仅 Senten（淘汰） |
| cat litter deodorizer | 5 | Senten 3 个重复铺货（淘汰）+ 猫砂盆整机 2 个（非耗材） |
| spin mop replacement head / mop refill pads | 1 + 1（同一款） | 可用：6 片装 |
| shower filter replacement cartridge | 5 | 实为整屋滤芯（1.9–3.9 kg），淘汰 |
| garbage disposal cleaner | 2 | 可用：Jue Fish 24 片；Citrus 仅 27 件（B 档） |
| ice maker cleaner | 3 变体（1 个商品） | 可用：Jakehoe（1/2/3 件装） |
| espresso cleaning tablets | 2 | 可用：Jue Fish 100 g（49 件）；另一条为 Senten "Home Cleaning Tablets"（淘汰） |
| washing machine tub cleaner | 3 | 仅 Senten（$15.99–33.46，淘汰） |
| washer cleaning tablets | 2 | 挡风玻璃清洗片（非本品类）+ Senten（淘汰） |
| air purifier replacement filter | 1 | 兼容 KJ420F-A35，US 30（淘汰） |
| humidifier filter | 2 | 雪茄保湿柜滤芯 + 蒸发式加湿器滤芯 2 片（US 44，B/C 档） |
| cat fountain filters | 1 | 实为整台 7 L 不锈钢饮水机（非耗材） |
| microfiber mop pads | 1 | 拖把桶套装（非耗材） |
| litter box liners | 10 | 实为椰棕花盆衬垫（9）+ 工具箱（1），品类不符 |
| cat litter box liners | 2 | 实为整台智能猫砂盆（$297–307），非耗材 |

**18 个零命中关键词**：washing machine cleaner、dishwasher cleaner、coffee machine descaler、mop replacement pads、vacuum cleaner filter replacement、cat water fountain filter、electric toothbrush replacement heads、water flosser replacement tips、dishwasher tablets、coffee descaler、electric mop replacement pads、shower filter、shower head filter、refrigerator deodorizer、drain cleaning、toothbrush replacement heads、oral irrigator tips、water filter cartridge。

> 另：`Jaysuing Washing Machine Cleaning Tablets`（CJJT213293901AZ / PID `1833073681317646336`，US 567，$9.99，45 g）含次氯酸钠（漂白成分）且描述写 "sterilize"、包装片数不明，$9.99 成本对应市场价没有毛利空间 → 淘汰。

## 5. 风险与待确认事项

1. **美→美运费为 $0 的 4 组 VID**（#4、#5、以及 Senten 全部）：CJ 返回了物流渠道（UPS/USPS/Uniuni/GOFO US to US，3–8 天）但 `logisticsPrice = 0`。上线前需在 CJ 后台或首单确认是否真"包邮"；若不是，按同类小件 $5–8 运费重算：例如 Mop 6 片装净利率会从 34% 降到 ~11%（$24.99 售价），需重新定价。
2. **美仓库存深度低**：A 档 6 款中 4 款库存 < 200 件（#6 仅 49、#4 仅 96、#1 177）。建议做"低库存下架/预售"开关，并每日同步一次库存。
3. **CJ 建议零售价不可信**（$16–$234 区间随意标），定价必须按 Amazon/Walmart 实际价格带；本报告中的建议零售价即按此锚定。
4. **合规**：清洁类产品描述避免医疗/杀菌功效宣称（如 "sterilize"、"antibacterial"），改用 "cleaning / descaling / deodorizing" 表述；CJ 详情里的 "sterilize" 等词不要照搬。
5. **成本结构**：单件运费 $5.67–7.88 占比高（60% 以上），单件零售毛利被压到 32–45%。**多件装/订阅装（2–3 盒）是提升客单价与毛利的关键**。

## 6. 顺带发现并修复的现网问题（需部署）

`lib/cjApi.ts` 的 `calculateFreight()` 读取的是 `item.freightPrice` / `item.shippingTime`，而 CJ 实际返回 `logisticsPrice` / `logisticAging`（已用原始响应确认，CN→US 与 US→US 均如此）。原代码会把所有 CJ 运费解析成 **0**，导致 `/api/cj/shipping` 与 `/api/paypal/create-order` 给 CJ 报价的商品**免运费**，fallback 平邮费率永远不会生效。

本次已修改：
- `calculateFreight()` 正确读取 `logisticsPrice` / `logisticAging`（兼容旧字段）；
- 新增 `getVariantStock()` / `getProductInventory()`；
- 兼容 `/product/stock/getInventoryByPid` 顶层用 `success` 而非 `result` 的响应。

## 7. 建议的下一步（Phase 1）

1. 用 A 档 #1–#3 三款耗材做首批上架（厨余粉碎机清洁片、洗衣机内筒清洁片、咖啡机清洁片），按报告零售价定价并设置多件装优惠。
2. 加一个每日定时任务：对已上架 SKU 调 `getProductInventory`，美仓库存 < 阈值自动提示/下架。
3. 部署 `calculateFreight` 修复并回归验证运费接口。
4. 调研期 2–4 周：以自然流量（SEO/内容）验证转化与复购，再决定是否扩到 Senten 的 Toilet Tablets（需先谈价）。

## 参考（零售价格锚点）

- Washing machine cleaning tablets 24-count：Amazon 促销价 $7.98–7.99，常规 24 片装 $20.99（Slickdeals / SnipBucks，2026-12）
- Garbage disposal cleaner 24-pack：Walmart $12.38（低至 $9.87）、Temu $19.98、DTC 品牌 $29.95
- Espresso machine cleaning tablets 100-count：Urnex Cafiza E16 $25.99、Nuova Simonelli $19.95、ACTIVE 120 片 $19.99
- Ice maker cleaner：液体 16 oz $13.99、32 oz $21.99；片剂 6–24 片 $7.99–11.98
