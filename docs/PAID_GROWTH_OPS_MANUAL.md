# Daimon Commercial Paid Monetization & Growth Operations Manual

## 1. Live Commercial Infrastructure Status (`v0.9.5-launch`)
- **Dedicated Paid Acquisition & KOL Landing Page**: `daimon.quest/launch`
- **Live Launch Promo Code (Auto-Applied on Stripe Checkout)**: `DAIMON20` (**20% OFF** auto-deducted on Apple Pay / Google Pay / Cards without typing)
- **Live ROAS & Channel Attribution Dashboard**: `/api/ops/pulse` (`paidOrdersTotal`, `paidRevenueUsd`, `channels7d`, `events7d`, `ordersByStatusAndSku`)
- **Stripe Metadata ROAS Tracking**: Every checkout session records `utm_source`, `utm_medium`, `utm_campaign`, `ref`, and `promo_code` directly in Stripe Dashboard -> Payments.

## 2. Live Discounted Price Ladder (With `DAIMON20` Auto-Applied)

| SKU | Product Surface | Standard Price | Launch 20% Off (`DAIMON20`) | Target Paid Acquisition Angle |
| :--- | :--- | :--- | :--- | :--- |
| `bond-deep` | `/bond` | `$3.99` | **`$3.19`** | Couples, crushes & co-founders testing 10-Year Decade Sync |
| `chat-pack` | `/reading` | `$4.99` | **`$3.99`** | Late-night 2 AM deep dialogue (+30 synthesis turns) |
| `relationship-crossroads` | `/decisions?tab=relationship` | `$4.99` | **`$3.99`** | High-intent relationship stay-or-go crossroads |
| `annual-pivot` | `/reading` | `$5.99` | **`$4.79`** | 2026–2027 Bing-Wu / Ding-Wei annual turning-point calendar |
| `career-pivot` | `/decisions?tab=career` | `$6.99` | **`$5.59`** | Competing job offers, salary negotiation & startup launch timing |
| `naming-atelier` | `/decisions?tab=naming` | `$8.99` | **`$7.19`** | Executive English names, Period-9 venture brands & baby names |
| `sanctuary-month` | All-Access Monthly | `$7.99/mo` | **`$6.39` first mo** | Active transition month unlimited pass |
| `sanctuary-year` | All-Access Annual | `$59.99/yr` | **`$47.99/yr` (`$3.99/mo`)** | High-LTV anchor (37% annual savings + 20% launch privilege) |

## 3. Campaign Tracking Paths (Pre-Wired with Auto-20% Off & UTM Attribution)

- **小红书聚光 / 蒲公英 KOL 主页路径**:
  `/launch?utm_source=xhs&utm_medium=paid_kol&utm_campaign=launch_2026&promo=DAIMON20`
- **Meta (Instagram Reels / Stories) — Dual-Bond Synastry Ad Set**:
  `/bond?utm_source=ig_ads&utm_medium=paid_social&utm_campaign=decade_sync&promo=DAIMON20`
- **Meta (Instagram Reels / Stories) — 2 AM Past Blind Test Ad Set**:
  `/launch?utm_source=ig_ads&utm_medium=paid_social&utm_campaign=blind_test_2am&promo=DAIMON20`
- **Google Search Ads — High-Intent Career & True Solar BaZi Ad Group**:
  `/launch?utm_source=google_ads&utm_medium=cpc&utm_campaign=true_solar_bazi&promo=DAIMON20`
- **X (Twitter) Promoted Thread / Bio Link**:
  `/launch?utm_source=x_ads&utm_medium=paid_social&utm_campaign=east_west_clock&promo=DAIMON20`

## 4. Paid Media Buying Playbook & Unit Economics Guardrails

### A. Unit Economics & Target CPA Thresholds
- **Blended First-Session Basket (AOV)**: `~$9.80` (75% micro-unlocks at `$3.19–$7.19` + 25% Sanctuary Monthly/Annual upgrades at `$6.39–$47.99`, Stripe fee `~3.4% + $0.30`, LLM inference cost `< $0.015/user`).
- **Gross Margin**: **`> 91%`** on web Stripe direct checkout (zero 30% App Store commission on web).
- **Target Metrics**:
  - Cold Paid CPC: `< $0.45` (Meta/X/XHS) · `< $0.90` (Google Search Exact Match)
  - Landing (`/launch`) -> Free Chart Calibration Rate: **`>= 42%`**
  - Free Chart -> Day-1 Paid Conversion Rate: **`>= 4.5%`** (breakeven CPA `~$8.90`; scale budget 2x on any ad set with Day-1 CPA `< $6.00`).

### B. Google Search Ads High-Intent Exact/Phrase Keywords
- **Ad Group 1 (True Solar BaZi)**: `"true solar time bazi calculator"`, `"four pillars of destiny calculator"`, `"bazi 10 year luck pillars"`, `"真太陽時八字排盤"`, `"八字大運流年精批"`
- **Ad Group 2 (Synastry & Timing)**: `"bazi compatibility calculator"`, `"eastern western astrology compatibility"`, `"八字合盤十年大運"`
- **Negative Keywords**: `-free pdf book`, `-course`, `-certification`, `-tarot deck physical`, `-crystal shop`

### C. Paid Ad Creative Assets Ready on Disk
- `9:16` Full-Screen Stories / Reels Creative (`1080x1920`): `/Users/wyon/ai/runs/daimon/growth-kit/paid-ad-9x16-stories-reels.png`
- `4:5` Mobile Feed Creative (`1080x1350`): `/Users/wyon/ai/runs/daimon/growth-kit/paid-ad-4x5-feed.png`
- `3:4` Xiaohongshu 8-Poster Matrix (`1080x1440`): `/Users/wyon/ai/runs/daimon/growth-kit/xhs-poster-1..8.png`
