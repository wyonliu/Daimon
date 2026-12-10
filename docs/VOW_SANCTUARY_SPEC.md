# Daimon Core Pillar Specification — 心願聖殿 · 迴響 (Vow Sanctuary · Future-Self Echo)

> **Strategic Origin**: Deep competitive verification of **Stella - Manifest Anything** (Sarah Perl / `@hhpriestess`, $340K–$360K MRR in 60 days, 400K+ downloads, 12K+ subscribers), generalized benchmarking across **CHANI** ($47.4M revenue), **Manifest - I Am** (WOOP + Believability Threshold + RAS), **Aya**, and **Emotional Self-Voice (ESV, arXiv:2409.11531)**, fused with **Affection** (`共鳴 → 心鏡 → 迴響`) and **Daimon** (`西盤看清你是誰，東盤鎖定何時出擊`).

---

## 1. Product Thesis: Why Daimon Surpasses Stella by an Order of Magnitude

### What Stella Proved About Modern Human Need
1. **Episodic Future-Self Audio Over Cold Todo Lists**: Exhausted modern users do not want another productivity checklist; they want an immersive, first/second-person narrative spoken *from the moment the wish is already real*, layered over ambient soundscapes during night/SATS (State Akin to Sleep) windows to calm the nervous system.
2. **High-Commitment Free-Text Input (IKEA Effect)**: Writing concrete names, numbers, and lived scenes in one's own words creates deep emotional ownership and 3–5× higher conversion than tap-only quizzes.
3. **Own-Voice Script Recording + Lockscreen Affirmations + Wall of Manifestations**: Hearing one's *own voice* read tailored affirmations (backed by ESV future-self continuity research) and seeing daily lockscreen cues drives daily retention and short-form video saves.

### Stella's 4 Verified Structural Flaws (From Live App Store & Google Play Audits)
1. **Zero Temporal Grounding (Blind Affirmation Backfire)**: Repeating "abundance flows effortlessly today" during an objective clash/depletion cycle triggers cognitive rejection (*Believability Threshold backfire*). Stella has no astronomical or Four-Pillars timing engine to distinguish **gestation days (蓄力涵養)** from **strike windows (破局出擊)**.
2. **Hostile Hard-Paywall Bait-and-Switch**: Users complete 38 free-text screens pouring out private dreams only to hit a $6.99–$9.99/week hard lockout before hearing a single second of audio—Stella's #1 source of 1-star uninstall rage.
3. **Template Fatigue & Pronunciation Glitches**: Generic daily story repeats, mangled partner/proper names in cloud TTS, and zero longitudinal memory of real-world obstacles.
4. **Fantasy Without Action or Fulfillment Closure**: No psychological obstacle contrast (WOOP) and no ceremonial Eastern **立願 (Vow) → 擇時行願 (Timed Action) → 應驗還願 (Fulfillment Seal)** loop.

### The Daimon × Affection Synthesis (`心願聖殿 · 迴響`)
- **Affection Layer (`心鏡 · 真實接納`)**: Receives the user's 2 AM desire *and* hidden fear without judgment or plastic toxic positivity.
- **Western Natal Layer (`西盤 · 破除內在卡點`)**: Grounds the script in the user's natal Moon/Venus/Saturn/Chiron structure so the narrative dissolves their specific self-sabotage pattern.
- **Eastern True Solar Layer (`東盤 · 鎖定天時與喜用五行`)**: Binds every vow to the user's **Favorable Element (`喜用神`)** (selecting the exact 5-Element procedural soundscape) and scans the **next 30 days + 12-Shichen intraday curve** to pinpoint:
  - **Gestation Phase (`涵養期`)**: Nervous-system grounding audio when energy is low/clashing.
  - **Prime Strike Window (`天時破局日 · 精確到兩小時吉時`)**: Concrete micro-action prompt when favorable Ten-God stems/branches align.

---

## 2. Five-Stage User Experience & Architecture

### Stage 1 · 三問立願 (60-Second High-Resonance Vow Ritual — Replacing 38 Exhausting Screens)
Route: `/vows` (Web) & `VowSanctuaryView.swift` (iOS Tab / Daily Portal).
- **Domain Pill**: `事業破局 Career & Venture` | `靈魂羈絆 Bond & Love` | `財富豐盛 Wealth & Flow` | `理想居所 Sanctuary & Home` | `身心修復 Vitality & Calm`
- **Three Guided Prompts** (Affection `三句相認` warmth, quiet-luxury `#09090B` Obsidian / `#C9A96E` Champagne Gold / `#F4EFE6` Xuan Paper, zero cheap emojis):
  1. **所求之事 (`desire`)**: *"用你最真實的話寫下這樁心願（可以寫下具體的人名、項目、數字或期限）。"*
  2. **已成之景 (`sensoryScene`)**: *"當它已經實現的那個清晨或夜晚，你身處哪裡？第一眼看到什麼、心裡鬆下了哪口氣？"*
  3. **暗面阻力 (`shadowBlock`)**: *"凌晨兩點沒人看見時，你最怕哪一步卡住或落空？"* (WOOP mental contrasting anchor).

### Stage 2 · 天時合參鑄符 (Deterministic East × West Vow Talisman — Instant `0ms` + Streamed Echo)
Immediately upon submission (**First Vow 100% Free — Zero Bait-and-Switch**):
1. **Deterministic Timing Engine (`web/src/lib/bazi/vow-timing.ts` & `DaimonCore/VowTimingEngine.swift`)**:
   - Computes the vow's **Target Ten-God Vector** (`事業` → 正官/七殺/食傷; `羈絆` → 正財/正官/日支合; `財富` → 正偏財/食傷生財; `居所` → 正印/田宅庫; `身心` → 印比調候).
   - Evaluates the user's **True Solar Natal Favorable Element (`喜用神`)** and scans the next **30 calendar days × 12 Shichen** to output:
     - `favorableElement`: `'Wood' | 'Fire' | 'Earth' | 'Metal' | 'Water'`
     - `nextStrikeWindows`: Top 3 upcoming peak dates + exact 2-hour Shichen windows (`dateISO`, `ganZhi`, `shichenSpan`, `reasonZh`, `reasonEn`)
     - `cautionWindow`: Nearest clash/depletion day where the user must rest rather than force outcomes.
2. **Procedural Five-Element Soundscape Engine (`web/src/lib/audio/five-element-soundscape.ts` & iOS `AVAudioEngine`)**:
   - Pure client-side WebAudio / `AVAudioSourceNode` synthesis (0 MB asset bloat, 0 copyright risk, instant offline playback):
     - **木 Wood (`晨林松風`)**: Warm band-passed pink noise breeze + 432 Hz / 528 Hz harmonic chimes.
     - **火 Fire (`子夜爐火`)**: Gentle hearth crackle envelope + warm 396 Hz amber drone.
     - **土 Earth (`陶缽微雨`)**: Soft rain patter + deep grounded 256 Hz Tibetan bowl resonance.
     - **金 Metal (`空谷清磬`)**: Pure crystalline sine bell harmonics + high-altitude air.
     - **水 Water (`深海潮汐`)**: Slow 0.08 Hz breathing ocean swell (6 breaths/min vagal-nerve entrainment).

### Stage 3 · 未來迴響夜聽 × 本我言靈刻印 (Future-Self Audio & Own-Voice Teleprompter)
1. **AI Streamed Synthesis (`POST /api/vows/synthesize` + `web/src/lib/ai/vow-prompt.ts`)**:
   - Generates structured bilingual JSON / streamed sections strictly grounded in `EvidenceGraph` + `soulMemory`:
     - `futureNarrative`: 180–240 word immersive sensory story set *on the exact upcoming favorable Solar Term / Strike Season* when the wish has materialized, naturally weaving the user's `sensoryScene` while gently disarming `shadowBlock` (respecting the user's Believability Threshold).
     - `threeAffirmations`: 3 concise, psychologically believable daily vows (`言靈`) calibrated to today's momentum (never manic delusion on low-qi days; grounded certainty on rest days, decisive boldness on peak days).
     - `microAction`: 1 concrete 5-minute physical move tied to the upcoming `nextStrikeWindow`.
2. **Dual Playback Modes**:
   - **Mode A · 守護靈夜聽 (Guardian Narrated Echo)**: Mixes localized neural speech (`speechSynthesis` / cloud TTS endpoint fallback) at `0.88x` calm cadence over the active 5-Element Soundscape.
   - **Mode B · 本我言靈跟讀刻印 (Own-Voice Teleprompter Imprint)**:
     - Screen displays the 3 tailored `言靈` lines in glowing Champagne Gold serif teleprompter cadence.
     - User holds the obsidian mic seal for 15–30 seconds to record in their **own voice** (`MediaRecorder` → local `IndexedDB` blob on Web; `AVAudioRecorder` → AppGroup container on iOS).
     - Plays back the user's own voice mixed live with the 5-Element Soundscape + 6-breath/min binaural/tidal envelope—solving TTS name-mispronunciation completely while maximizing ESV neural self-continuity, 100% private on-device.

### Stage 4 · 每日羅盤、鎖屏靈符與暮色應驗閉環 (`/daily` + `soul-memory.ts` + `DaimonTalismanWidget`)
- **`/daily` Integration**: When an active Vow exists, `/daily` renders a compact **「今日心願迴響 · ACTIVE VOW ALIGNMENT」** card right below the 12-Shichen Tide: showing today's alignment score for that vow, today's 1-line `言靈` (with 1-tap 60s listen), and whether today is a **涵養蓄力日** or **天時破局日**.
- **`soul-memory.ts` & `ritual.ts` Upgrade**:
  - Add `'vow'` and `'vow_fulfilled'` to `SoulMemoryKind` so every Daimon chat (`/reading`, `/oracle`, `/decisions`, `/bond`) remembers what the user is actively calling into their life.
  - Evening `DailyCheckIn` adds a 1-tap toggle: **「今日已為心願落子／捕捉到同步徵兆 (Logged Vow Action / Synchronicity)」** (`+5 ✦` Sovereign Credits reward).
- **iOS Lock Screen Widget (`DaimonTalismanWidget.swift`)**:
  - Extend `DailyWidgetSnapshot` with optional `activeVowWhisperZh` / `activeVowWhisperEn` and `activeVowStrikeSpan`.
  - When present, `.accessoryRectangular` (iOS Lock Screen) displays the user's daily Vow Affirmation + prime 2-hour Shichen window right on the iPhone Lock Screen—matching Stella's highest-retention lockscreen hook with real astronomical timing!

### Stage 5 · 3:4 黑曜金心願靈符卡 & 應驗還願長卷 (Viral UGC & Fulfillment Ceremony)
- **Privacy-Safe 3:4 Vow Talisman Poster (`share-image.ts` → `generateVowTalismanCard`)**:
  - Exports a museum-grade 1080×1440 `#09090B` × `#C9A96E` talisman showing the 5-Element seal, Natal × Solar Term stamp, next Strike Window GanZhi, and the poetic 1-line `言靈` (**never leaking raw private names/numbers unless toggled on**)—engineered for Xiaohongshu / IG Stories / WeChat Moments curiosity (*"這是什麼許願靈符？"*).
- **應驗還願 (`Fulfill Vow Ceremony`)**:
  - 1-tap seal transforms an active vow into a golden fulfilled artifact in `/journey`, generating a **「立願日 → 應驗日 · 天時印證卡」** (showing exact days elapsed and the GanZhi resonance on the day it came true).

---

## 3. Commercial & Sovereign Credits Integration (Zero Friction, High LTV)

| Tier | Access Rule | SKU / Credit Sink |
| --- | --- | --- |
| **First Active Vow (Free Hook)** | 1 active vow + 5-Element Soundscape + 1st AI Future-Self Echo + Own-Voice Teleprompter Recording + 3:4 Talisman Export | **$0 Free** (eliminates Stella's 1-star paywall rage & lifts `landing → activation`) |
| **Additional Parallel Vows / Deep 90-Day Strike Calendar** | Up to 5 concurrent vows across Career/Love/Wealth + daily evolving GanZhi audio chapters + 90-day strike calendar | **`60 ✦` Credits** per vow pack, OR new micro-SKU `vow-atelier` (**$3.99** / **$3.19** with `DAIMON20`), OR **100% Unlimited** inside **`sanctuary-month` ($6.39)** & **`sanctuary-year` ($47.99)** |

---

## 4. Implementation Checklist for `Daimon升级主控` (R19+ Execution Plan)

1. **Data & Timing Engine**:
   - Create `web/src/lib/bazi/vow-timing.ts` (+ unit test `vow-timing.test.ts`) & `web/src/lib/vows-store.ts` (localStorage + IndexedDB own-voice audio blob + D1 encrypted sync for logged-in accounts).
   - Extend `web/src/lib/soul-memory.ts` (`SoulMemoryKind |= 'vow' | 'vow_fulfilled'`).
2. **Audio & AI Synthesis**:
   - Create `web/src/lib/audio/five-element-soundscape.ts` (WebAudio 5-Element procedural ambient generator + Own-Voice recorder mixer).
   - Create `web/src/lib/ai/vow-prompt.ts` & `web/src/app/api/vows/synthesize/route.ts` (with `api-guard`, Believability-Threshold safety rails, and deterministic fallback if offline).
3. **Web UI & Viral Share**:
   - Ship `web/src/app/vows/page.tsx`, link from Navbar / Homepage / `/daily` active vow banner, and add `generateVowTalismanCard()` to `web/src/lib/share-image.ts`.
   - Add bilingual Programmatic SEO hub `/almanac/vows` (Period-9 & 10-Day-Master timed manifestation guides) to capture high-intent manifestation + astrology organic search traffic.
4. **Native iOS Parity**:
   - Add `VowTimingEngine.swift` in `DaimonCore`, `VowSanctuaryView.swift` in `DaimonApp/Views`, and lockscreen vow affirmation support in `DaimonTalismanWidget.swift`.
5. **Verification Gates**:
   - `npm run typecheck`, 100% Vitest suite pass, Playwright E2E verification, `opennextjs-cloudflare build` + `wrangler deploy`, and iOS `xcodebuild` compile check.
