# Daimon 交接文档（开发·优化·商业化全量汇总）

> **⚠️ 已作废（2026-07-30 归档）**：本文的美元区定位、支付宝收款、激进付费墙策略均已被《[DAIMON_90天商业化作战基线_2026-07-30](../DAIMON_90天商业化作战基线_2026-07-30.md)》取代。仅 §5 引擎内幕与 §11 文件索引仍有技术参考价值，开发以基线文档为准。

> 给接管本项目的AI/工程师。自包含：读本文＋代码即可接手。
> 项目根 `/Users/wyon/root/code-ai/daimon/`，主代码 `web/`（Next.js 14）。2026-06交接。

## 0. 接手第0步
`web/src/app/pay/page.tsx` 加了 `const zh = locale === 'zh-TW'` 但双语替换只做了一半，`zh` 可能"声明未使用"。先 `cd web && npm install && npm run build`；若报错，补完pay页英文（§6.2）或删掉那行 `const zh`。绿了再往下。

## 1. 是什么 / 为什么是最顶
Daimon＝AI命理引擎，八字四柱＋西洋占星合一，卖点是"确定性天文历算真排盘，不是AI瞎猜"。定位：**面向全球华人与东方玄学爱好者的AI命理顾问，收美元。**

2026真实数据横评六方向，Daimon最顶：

| 方向 | 市场/增速 | 毛利 | 留存 | 护城河 | 一人+中国身份 | 判决 |
|---|---|---|---|---|---|---|
| **东方玄学AI命理(Daimon)** | 星座命理约$57亿/年增20%；Astrotalk约$1.45亿营收、盈利、冲$13-15亿独角兽 | 极高(确定性引擎+便宜中国模型+高客单+微交易) | 消费类最好D90约28-36%，AI再+10-18% | 确定性八字引擎+东西合参，大厂不吞、非GPT壳 | 顶(八字=中国文化资产；只要生辰不要人脸避法律雷；已建成) | **最顶** |
| Solo AI工具SaaS(HeadshotPro$3.6M ARR) | 大而分散 | 90%+ | 中 | 弱/靠执行、头像类商品化 | 一人可跑但不吃中国优势 | 次选 |
| 垂直AI agent | $526亿(2030)/年增约50% | 60-80% | 高 | 强但要企业销售/牌照 | 差(中国身份+医疗法律硬伤，偏团队) | 不适合一人 |
| AI陪伴 | 号称最大 | 高但流失吞噬 | 差(年留存21%<非AI31%) | 中 | 未成年/NSFW法律雷 | 陷阱 |
| 生成媒体 | 数亿 | 可以 | 一次性churn高 | 弱(被GPT-image吞、程序化SEO已死) | 一般 | 重伤 |
| 新兴未验证 | 未知 | 未知 | 未知 | 未知 | 未验证<已建成 | 不如Daimon |

赢因：有确定性文化护城河(工具SaaS没有)；一人真能跑无需企业销售(agent做不到)；留存好且无未成年/NSFW雷(陪伴死穴)；大厂一条更新吞不掉(生成媒体死穴)；已验证已建成(比新兴稳)。Astrotalk证明"命理=真印钞机"，Daimon用一人+AI+纯软件(不靠真人marketplace)去接同一需求=印钞机版本。

## 2. 战略定位(关键：重新瞄准)
原产品瞄错了市场(大陆+支付宝+¥19+繁体)。改成：
- **市场**：海外美元区——东南亚华人(新马港台印尼)+西方TikTok上对八字好奇的年轻人(东方玄学正在东南亚年轻人翻红)。
- **定价面向**：海外华人为专业八字报告付新币79-139(约$62-109)；西方星座App订阅$9.99/月起。
- **对外定位**："自我认识/性格洞察"，不是"预测命运"——避监管、更高级。
- **产品灵魂**：从"算一次就走"改成"每天回来的本命仪式+越用越离不开的长期数据"。这是留存命门。
- **招牌差异**：东西合参(八字×西洋双命盘)，Co-Star只有西洋、中国App多半只有八字。
- **中国身份=资产**：八字是地道中国文化，创始人比硬贴"中国生肖"的西方团队都懂。

## 3. 商业模式与定价
1. **订阅**(每日仪式+无限深聊AI命理师)：$7.99-9.99/月或$39.99-79.99/年。用AI无限深聊接住"找大师咨询"的高付费意愿(Astrotalk九成收入来自按分钟跟人聊)。
2. **高客单一次性报告**(华人专属)：八字起名$99(海外华人验证愿付新币188-424)；择时生子/剖腹产择日$399(新加坡大师明码新币2888)。组合"备孕→择时→起名"造人全流程，一套引擎吃三段。
3. **裂变**：合盘(必须拉第二人)免费引流→付费解锁深度。

付费墙已工程化(多档诱饵定价、沉没成本聊天墙、截断teaser、续费券)。收款现走支付宝(需改，见§7)。

## 4. 已建成(当前状态)
栈：Next.js 14+TS+Tailwind。AI走**OpenRouter调DeepSeek**(已用便宜中国模型)。存储localStorage(无后端)。双语en/zh-TW用`t()`+`useLocale()`。部署Vercel(国际)+Cloudflare Pages(国内)。

**A. 留存闭环(新增)**
- `lib/ritual.ts`：应验记录(每天记一句+"准不准"星级)+连续打卡streak+长期统计("你的偏财日最准"这种规律)。localStorage、抽象好以后上云只改这层。
- `components/DailyCheckIn.tsx`：打卡卡片。"准不准"是关键数据资产。
- `components/StreakBadge.tsx`、`app/journey/page.tsx`：连续徽章+旅程长期回看(沉没成本)。
- 已接进`app/daily/page.tsx`；`components/BottomNav.tsx`加旅程入口；i18n补`ritual.*`；daily页硬编码中文已双语化。

**B. 高客单第二曲线(新增，复用八字引擎)**
- `lib/bazi/timing.ts`：择时生子引擎，命盘六维打分(五行平衡/日主中和/格局/用神到位度/神煞/地支冲刑+可选父母合婚)，时间窗反向搜索排序。GPT算不了、引擎能算=真护城河。
- `lib/bazi/naming.ts`(+约90字库)：八字起名引擎，补喜用神非五格查表，首字去重保多样。
- `lib/bazi/shichen.ts`(时辰轻数据)、`lib/bazi/cities.ts`(真太阳时城市经度表)。
- `lib/ai/timing-prompt.ts`、`naming-prompt.ts`；`app/api/timing`、`api/naming`(OpenRouter流式，SSE已健壮、早断cancel上游省token)。
- `app/timing`、`app/naming`(表单含出生地下拉真太阳时)；`components/PremiumGate.tsx`(美元付费墙)；`subscription.ts`加`unlockReport`/`hasReport`；`pay/page.tsx`加timing/naming两个美元SKU($399/$99)；首页加入口。

**命理引擎多轮专业优化(已落地实测)**
天文层(四柱/藏干/纳音/大运)、神煞口诀、空亡经红队核对全对。解释层修正：
- E1得令：月令加权+`analyzeDayMasterStrength`得令修正(原纯百分比会判反，如丙火生子月)。
- E2调候：`TIAOHOU`表(穷通宝鉴)。冬火/冬水补火、夏木/夏金补水、金水伤官补火。实测丙火生子月喜用神首位正确给火。
- 从格：`isFollow`识别(无根无助一气独旺则从其势，印比反成忌)；timing里从格不扣不平衡分、不以弱论。
- 真太阳时：`calculateBazi`加`longitude`/`tzMeridian`，按经度+时区标准经线校正(新加坡104°E但UTC+8约-64分能跨时辰)。实测12点午时经新加坡校正时柱戊午变丁巳。
- 用神到位度：timing新增一维(选出的盘有没有补到用神—择日最核心)+神煞降权。
- 三合三会：`findBranchInteractions`补三合局/三会方。
- 大运纳入：daily每日运势按当前大运合喜用神则上限升、忌神则收。
- 稳定性：SSE健壮(不再报Controller already closed)、getStats内联、daysTracked防负、日期校验、子时显示、价格口径、break-words、打卡可清空、英文小缺口。

## 5. 引擎内幕(护城河=专业准确性)
- 放心(机械查表全对)：lunar-javascript排四柱(子时换日sect=1)、神煞/空亡口诀经核对正确。
- 已修(见§4)：得令/调候/从格/真太阳时/用神到位/三合三会/大运。
- 仍简化(红队flag，未做)：格局未判"月令透干"与"格成/格破"；神煞是布尔未判落宫吉凶；真太阳时未含均时差(±16分)与夏令时；起名库仅约90字、故意无三才五格(懂行家长信五格，建议至少算出作参考)；个别字五行争议("墨"归土vs主流归水)。

## 6. 剩余工作(按优先级)
**6.1 命理深化(护城河，最高)**：①格局加月令透干+格成/格破 ②神煞落宫吉凶联动 ③真太阳时补均时差+夏令时 ④起名库扩到几百字+三才五格参考+复核争议字 ⑤大运更精细并纳入起名/择时。
**6.2 双语与UX(海外漏斗)**：①pay页整页英文补全(现只一半，英文用户点解锁落到全中文收银页，漏斗断在最后一步，ROI最高) ②移动端安全区(`pb-[env(safe-area-inset-bottom)]`)、触摸目标≥44px、择时时辰grid/父母行窄屏纵向堆叠。
**6.3 留存V2(需后端)**：真账号(邮箱/Apple/Google)+云端同步+**推送通知**。跨设备留存和"AI主动每天找你"的地基，把日活变不流失订阅。现为localStorage纯前端MVP。

## 7. 落地栈(实体·支付·技术·合规)
reframe：别洗白国安身份(Manus案证明offshore洗不掉、新加坡洗白被稽查)。只需(1)稳收USD(2)让买家信任数据路径。
- **实体**：香港Ltd收单/签约+前置Merchant-of-Record(代收款服务商)当名义卖家。香港对大陆创始人无需本地董事、territorial可0%税。想拿美国VC才换Delaware C-corp(吃21%税，PAFACA仍把香港算中国)。
- **支付**：MoR主轨(B2B用Paddle，B2D用Polar/Lemon Squeezy)+自有Stripe备用。**消费收款优先走苹果/谷歌应用内购买或MoR，绕开支付商对"算命/占卜"的品类禁令**。一键退+明示自动续订，退款率<1%(否则Stripe冻结=灭顶)。
- **技术/模型**：DeepSeek/Qwen开源权重跑**非中国的西方GPU**(Fireworks/Together/DeepInfra美区或自建US/EU)，数据全程US/EU中和"数据进中国"。中性英文品牌。**v1绝不碰PHI/PCI/受监管数据、绝不做人脸手相**(只要生辰，避BIPA生物识别法+"中国App采集美国人面部"最坏观感)。
- **合规红线**：①苹果4.3(b)算命属饱和品类会下架同质App，自研双引擎="有意义的不同"是护身符，别用"仅供娱乐"免责(苹果说无效) ②绝不做情感陪伴(未成年自杀诉讼、加州SB243个人可告)与"治疗"(伊利诺伊/内华达禁AI治疗)；占星/命理天然在雷区外，加"AI男女友"就踩雷 ③中国大陆商业算命App不可行，**离岸only**(地理围栏挡大陆IP、不上大陆商店、不做简体营销)，主战场海外 ④中国身份+收美国数据=PAFACA国安框架(香港=中国)，靠控制权结构距离+数据存西方+砍人脸钝化，**建议请美国国安/数据律师专门拆这条**(决定会不会被行政令归零)。

## 8. GTM与90天验证
- 分发：程序化SEO-over-真实数据(按生肖/星座/年份/城市真实内容页非薄页)；TikTok/小红书"读你的盘"短视频；合盘社交裂变(最易传播)。
- 择时/起名精准渠道：月子中心、婚庆、华人妈妈群(剖腹产择日天然绑月子中心)。
- 90天指标(达标即重注)：合盘分享率>25%；每日仪式D30留存明显高于纯星座App基准；海外美元付费转化>3%，且$99起名/$399择时能真成交(先小红书海外/华人妈妈群小成本跑量，$399能否成交是最关键信号)。
- 诚实风险：红海(参天Cantian AI等一堆AI八字App在做，C端高品味+双文化+美元订阅还空着)；靠成本+质量+速度+窄楔子赢不靠新鲜；高客单起名/择时是信任生意，现实是"一人+AI+挂名/合作大师"做信任锚。

## 9. 开发环境与部署
- Node：Homebrew装(`brew install node`，v26)。
- 构建/跑：`cd web && npm install && npm run build`；本地`npx next start -p 3100`(首请求现编译稍慢)。
- 环境变量：`web/.env.local` 需 `OPENROUTER_API_KEY`(缺了引擎结构化结果仍返回、只是无AI解读)。
- AI模型：各route.ts用OpenRouter的`deepseek/deepseek-chat-v3-0324`，改供应商就改fetch。
- 部署：Vercel(国际daimon-app.vercel.app)+Cloudflare Pages(国内daimon-aqa.pages.dev，`npm run pages:deploy`，要求路由`runtime='edge'`)。支付宝码在`web/public/alipay-qr.jpg`。
- 实测：起服务器POST `/api/naming`、`/api/timing`、`/api/calculate`、`/api/daily`(body见各route.ts)。首个SSE事件是结构化数据(喜用神/排名/命盘)，之后流式AI报告，可只读首行验证引擎。

## 10. 接管优先级路线图
- 第0步：build收口(§0)。
- P0：pay页整页英文(§6.2-1)；换收款——timing/naming解锁接真实美元结账(代码/解锁/闭环已就绪，只差商户密钥+换结账链接，见§7)。
- P1：命理深化(§6.1护城河)+移动端(§6.2-2)。
- P2：真账号+云端+推送(§6.3需后端)。
- 贯穿：小成本跑量验证真实付费(§8的90天指标)，别自嗨。

## 11. 文件索引
引擎`lib/bazi/`：calculator.ts、daily.ts、timing.ts、naming.ts、shensha.ts、compatibility.ts、shichen.ts、cities.ts、constants.ts、verification.ts。
AI`lib/ai/`：system-prompt.ts(命盘深度解读，很专业=质量护城河)、daily-prompt.ts、timing-prompt.ts、naming-prompt.ts。
其他`lib/`：ritual.ts、subscription.ts、user-profile.ts、i18n.ts、share-image.ts、social-proof.ts、invite.ts、astro/zodiac.ts。
路由`app/api/`：calculate、daily、match、chat、timing、naming、webhook。
页面`app/`：page、daily、journey、timing、naming、match、reading、settings、pricing、pay、success、refund、fortune/[date]、zodiac/[sign]、match/invite/[code]。
组件`components/`：DailyCheckIn、StreakBadge、PremiumGate、BottomNav、BirthForm、BaziChart、ChatInterface、各Paywall、LocaleProvider、OnboardingFlow等。
早期战略文件(在`/Users/wyon/root/moreal/`可搬来)：`daimon重构与东方玄学AI终选-2026Q2.md`、`一人AI印钞机-最终方案-2026Q2.md`。

---
*一句话：方向已被2026真实数据反复确认为最顶。护城河=命理引擎的专业准确性，别做成GPT壳。先收口build+补海外美元漏斗，再深化命理+上后端推送，同时小成本跑量验证真实付费，别自嗨。*
