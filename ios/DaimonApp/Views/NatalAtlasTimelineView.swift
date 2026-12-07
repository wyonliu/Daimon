import SwiftUI
import DaimonCore

public struct NatalAtlasTimelineView: View {
    public let chart: BaZiChart
    public let astrolabe: WesternNatalAstrolabe
    public let evidence: EastWestEvidenceGraph
    public let isZh: Bool

    @State private var selectedYearIndex: Double = 0
    @State private var lastTickedIndex: Int = -1
    @State private var showMasterDraft: Bool = false
    @State private var askQuestion: String = ""
    @State private var uncutAsk: Bool = true
    @State private var liveDaimonReply: String?
    @State private var askingDaimon: Bool = false

    public init(chart: BaZiChart, astrolabe: WesternNatalAstrolabe, evidence: EastWestEvidenceGraph, isZh: Bool) {
        self.chart = chart
        self.astrolabe = astrolabe
        self.evidence = evidence
        self.isZh = isZh
    }

    public var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 18) {
                // 1. Soul Prism Header (Daylight vs 2 AM)
                VStack(alignment: .leading, spacing: 14) {
                    HStack {
                        VStack(alignment: .leading, spacing: 4) {
                            Text(isZh ? chart.guardianTitleZh : chart.guardianTitleEn)
                                .font(.system(size: 11, weight: .semibold, design: .monospaced))
                                .tracking(1.6)
                                .foregroundStyle(DaimonTheme.champagneGold)
                            let sun = astrolabe.planets.first { $0.body == "Sun" }
                            Text(isZh
                                 ? "\(chart.day.ganZhi)本命 × 太陽\(sun?.sign.zh ?? "")"
                                 : "\(chart.day.stemElement.en) Core × \(sun?.sign.en ?? "") Sun")
                                .font(.system(size: 21, weight: .bold, design: .serif))
                                .foregroundStyle(DaimonTheme.xuanPaper)
                        }
                        Spacer()
                        Text(chart.day.stem)
                            .font(.system(size: 38, weight: .bold, design: .serif))
                            .foregroundStyle(DaimonTheme.mineralColor(for: chart.day.stemElement.en))
                    }

                    VStack(alignment: .leading, spacing: 10) {
                        prismBox(
                            title: isZh ? "白晝外顯氣場 · DAYLIGHT PERSONA" : "DAYLIGHT AURA",
                            text: isZh ? chart.daylightAuraZh : chart.daylightAuraEn
                        )
                        prismBox(
                            title: isZh ? "凌晨兩點暗面 · 2 AM INNER TRUTH" : "2 AM SHADOW",
                            text: isZh ? chart.midnightShadowZh : chart.midnightShadowEn
                        )
                    }
                }
                .quietLuxuryCard(highlighted: true)

                // 2. Plain-Language East × West Synthesis Cards
                ForEach(evidence.cards) { card in
                    VStack(alignment: .leading, spacing: 6) {
                        Text(isZh ? card.tagZh : card.tagEn)
                            .font(.system(size: 10, weight: .semibold))
                            .tracking(1.5)
                            .foregroundStyle(DaimonTheme.champagneGold)
                        Text(isZh ? card.headlineZh : card.headlineEn)
                            .font(.system(size: 16, weight: .semibold, design: .serif))
                            .foregroundStyle(DaimonTheme.xuanPaper)
                        Text(isZh ? card.bodyZh : card.bodyEn)
                            .font(.system(size: 13))
                            .foregroundStyle(DaimonTheme.mutedPaper)
                            .lineSpacing(3)
                        Text(card.technicalFootnote)
                            .font(.system(size: 10, design: .monospaced))
                            .foregroundStyle(DaimonTheme.subtleInk)
                            .padding(.top, 2)
                    }
                    .quietLuxuryCard()
                }

                // 3. Draggable 80-Year Decade × Annual Verification Scrubber OR Honest 3-Pillar Sensitivity
                if chart.hourKnown, !chart.annualTimeline.isEmpty {
                    scrubberSection
                } else if let sens = chart.threePillarSensitivity {
                    honestThreePillarSection(sens)
                }

                liveDaimonConsultSection

                // 4. Expandable Master Technical Astrolabe & Four Pillars Draft
                VStack(alignment: .leading, spacing: 12) {
                    Button {
                        withAnimation(.easeInOut(duration: 0.25)) {
                            showMasterDraft.toggle()
                        }
                        DaimonHaptics.shared.timelineTick()
                    } label: {
                        HStack {
                            VStack(alignment: .leading, spacing: 2) {
                                Text(isZh ? "宗師專業排盤底稿 · MASTER DRAFT" : "MASTER ASTROLABE & FOUR PILLARS DRAFT")
                                    .font(.system(size: 10, weight: .semibold))
                                    .tracking(1.5)
                                    .foregroundStyle(DaimonTheme.champagneGold)
                                Text(isZh ? "四柱十二長生／藏干權重／十星精確度數" : "Inspect 12 Stages, Hidden Roots & 11 Planetary Degrees")
                                    .font(.system(size: 13, weight: .medium))
                                    .foregroundStyle(DaimonTheme.xuanPaper)
                            }
                            Spacer()
                            Text(showMasterDraft ? "−" : "+")
                                .font(.system(size: 18, weight: .medium, design: .monospaced))
                                .foregroundStyle(DaimonTheme.champagneGold)
                        }
                    }
                    .buttonStyle(.plain)

                    if showMasterDraft {
                        Divider().overlay(Color.white.opacity(0.08))
                        HStack(spacing: 8) {
                            pillarColumn(label: isZh ? "年柱" : "Year", pillar: chart.year)
                            pillarColumn(label: isZh ? "月柱" : "Month", pillar: chart.month)
                            pillarColumn(label: isZh ? "日柱" : "Day", pillar: chart.day)
                            if let hr = chart.hour {
                                pillarColumn(label: isZh ? "時柱" : "Hour", pillar: hr)
                            }
                        }

                        Divider().overlay(Color.white.opacity(0.08))
                        VStack(alignment: .leading, spacing: 6) {
                            Text(isZh ? "西洋星曆精確落座" : "Western Natal Ephemeris")
                                .font(.system(size: 11, weight: .semibold))
                                .foregroundStyle(DaimonTheme.champagneGold)
                            ForEach(astrolabe.planets.prefix(8)) { p in
                                HStack {
                                    Text("\(p.symbol) \(isZh ? p.bodyZh : p.body)\(p.retrograde ? " Rx" : "")")
                                        .font(.system(size: 12))
                                        .foregroundStyle(DaimonTheme.xuanPaper)
                                    Spacer()
                                    Text("\(isZh ? p.sign.zh : p.sign.en) \(p.degreeInSign)°\(String(format: "%02d", p.minuteInSign))′")
                                        .font(.system(size: 11, design: .monospaced))
                                        .foregroundStyle(DaimonTheme.mutedPaper)
                                }
                            }
                        }
                    }
                }
                .quietLuxuryCard()
            }
            .padding(18)
        }
        .background(DaimonTheme.obsidian.ignoresSafeArea())
        .onAppear {
            let currentYear = Calendar.current.component(.year, from: Date())
            if let idx = chart.annualTimeline.firstIndex(where: { $0.year == currentYear }) {
                selectedYearIndex = Double(idx)
                lastTickedIndex = idx
            }
        }
    }

    private var scrubberSection: some View {
        let idx = min(max(0, Int(selectedYearIndex.rounded())), chart.annualTimeline.count - 1)
        let node = chart.annualTimeline[idx]
        let currentYear = Calendar.current.component(.year, from: Date())

        return VStack(alignment: .leading, spacing: 14) {
            HStack {
                VStack(alignment: .leading, spacing: 2) {
                    Text(isZh ? "十年大運 × 80 年流年驗證時間軸" : "80-YEAR DECADE × ANNUAL SCRUBBER")
                        .font(.system(size: 10, weight: .semibold))
                        .tracking(1.6)
                        .foregroundStyle(DaimonTheme.champagneGold)
                    Text(isZh ? "左右滑動檢驗過往應驗 · 預判未來攻守期" : "Drag to Verify Past Years & Lock Future Windows")
                        .font(.system(size: 14, weight: .semibold, design: .serif))
                        .foregroundStyle(DaimonTheme.xuanPaper)
                }
                Spacer()
                Text("\(node.score)/100")
                    .font(.system(size: 13, weight: .bold, design: .monospaced))
                    .foregroundStyle(DaimonTheme.paleGold)
            }

            Slider(
                value: $selectedYearIndex,
                in: 0...Double(max(1, chart.annualTimeline.count - 1)),
                step: 1
            )
            .tint(DaimonTheme.champagneGold)
            .onChange(of: selectedYearIndex) { _, newValue in
                let i = Int(newValue.rounded())
                if i != lastTickedIndex {
                    lastTickedIndex = i
                    DaimonHaptics.shared.timelineTick()
                }
            }

            VStack(alignment: .leading, spacing: 6) {
                HStack {
                    Text("\(String(node.year)) · \(node.ganZhi)")
                        .font(.system(size: 18, weight: .bold, design: .monospaced))
                        .foregroundStyle(DaimonTheme.paleGold)
                    Text("(\(node.decadeGanZhi)大運 · \(node.age)\(isZh ? "歲" : "y"))")
                        .font(.system(size: 12))
                        .foregroundStyle(DaimonTheme.subtleInk)
                    Spacer()
                }
                Text(isZh ? node.headlineZh : node.headlineEn)
                    .font(.system(size: 13, weight: .medium))
                    .foregroundStyle(DaimonTheme.xuanPaper)

                if node.year < currentYear {
                    Text("◈ \(isZh ? node.verificationCueZh : node.verificationCueEn)")
                        .font(.system(size: 12))
                        .foregroundStyle(DaimonTheme.champagneGold)
                        .padding(.top, 2)
                }
            }
            .padding(12)
            .background(RoundedRectangle(cornerRadius: 12).fill(DaimonTheme.obsidianRaised))
        }
        .quietLuxuryCard()
    }

    private func honestThreePillarSection(_ sens: ThreePillarSensitivity) -> some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack {
                Text(isZh ? "誠實三柱六字模式" : "HONEST 3-PILLAR MODE")
                    .font(.system(size: 10, weight: .semibold))
                    .tracking(1.6)
                    .foregroundStyle(DaimonTheme.champagneGold)
                Spacer()
                Text(isZh ? "全天穩定度 \(sens.stabilityPercent)%" : "\(sens.stabilityPercent)% Stability")
                    .font(.system(size: 11, design: .monospaced))
                    .foregroundStyle(DaimonTheme.paleGold)
            }
            ForEach(isZh ? sens.invariantTruthsZh : sens.invariantTruthsEn, id: \.self) { truth in
                Text("◈ \(truth)")
                    .font(.system(size: 12))
                    .foregroundStyle(DaimonTheme.xuanPaper)
            }
        }
        .quietLuxuryCard()
    }


    private var liveDaimonConsultSection: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack {
                Text(isZh ? "對話本命守護靈 · LIVE DAIMON" : "CONSULT YOUR DAIMON LIVE")
                    .font(.system(size: 10, weight: .semibold, design: .monospaced))
                    .tracking(1.5)
                    .foregroundStyle(DaimonTheme.champagneGold)
                Spacer()
                Button {
                    uncutAsk.toggle()
                    DaimonHaptics.shared.timelineTick()
                } label: {
                    Text(uncutAsk ? (isZh ? "◈ 真話手術刀" : "◈ Uncut") : (isZh ? "溫潤庇護" : "Sanctuary"))
                        .font(.system(size: 10, weight: .semibold))
                        .padding(.horizontal, 8)
                        .padding(.vertical, 4)
                        .background(Capsule().fill(DaimonTheme.champagneGold.opacity(uncutAsk ? 0.22 : 0.08)))
                        .foregroundStyle(DaimonTheme.paleGold)
                }
                .buttonStyle(.plain)
            }

            HStack(spacing: 8) {
                TextField(
                    isZh ? "追問你的事業轉折、關係拉扯或今年進退…" : "Ask about a career move, timing window, or tension…",
                    text: $askQuestion
                )
                .textFieldStyle(.plain)
                .font(.system(size: 13))
                .padding(10)
                .background(RoundedRectangle(cornerRadius: 10).fill(DaimonTheme.obsidianRaised))
                .foregroundStyle(DaimonTheme.xuanPaper)

                Button {
                    askLiveDaimon()
                } label: {
                    Text(askingDaimon ? "…" : (isZh ? "推演" : "Ask"))
                        .font(.system(size: 12, weight: .semibold))
                        .padding(.horizontal, 14)
                        .padding(.vertical, 10)
                        .background(RoundedRectangle(cornerRadius: 10).fill(DaimonTheme.champagneGold))
                        .foregroundStyle(DaimonTheme.obsidian)
                }
                .buttonStyle(.plain)
                .disabled(askingDaimon)
            }

            if let reply = liveDaimonReply {
                Text(reply)
                    .font(.system(size: 13))
                    .foregroundStyle(DaimonTheme.xuanPaper)
                    .lineSpacing(4)
                    .padding(12)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .background(RoundedRectangle(cornerRadius: 12).fill(DaimonTheme.obsidianRaised))
            }
        }
        .quietLuxuryCard(highlighted: true)
    }

    private func askLiveDaimon() {
        DaimonHaptics.shared.timelineTick()
        askingDaimon = true
        let q = askQuestion.trimmingCharacters(in: .whitespacesAndNewlines)
        let sun = astrolabe.planets.first { $0.body == "Sun" }?.sign.en ?? "Aries"
        let moon = astrolabe.planets.first { $0.body == "Moon" }?.sign.en ?? "Taurus"
        let baziSum = "Day Master (日主): \(chart.day.stem) — \(chart.day.stemElement.en) yang\nYear: \(chart.year.ganZhi)\nMonth: \(chart.month.ganZhi)\nDay: \(chart.day.ganZhi)\nHour (時柱): \(chart.hour?.ganZhi ?? "Unknown")\nFavorable (喜用): \(chart.favorableElements.map(\.en).joined(separator: ", "))"
        let westSum = "Sun Sign: \(sun)\nMoon Sign: \(moon)"
        let zhFlag = isZh
        let uncutFlag = uncutAsk
        Task {
            let out = await DaimonAPIClient.shared.fetchDaimonChatReply(
                baziSummary: baziSum,
                westernSummary: westSum,
                userQuestion: q.isEmpty ? (zhFlag ? "請給我最核心的本命與今年進退判斷。" : "Give me my sharpest East-West timing read right now.") : q,
                isZh: zhFlag,
                uncutMode: uncutFlag
            )
            await MainActor.run {
                self.liveDaimonReply = out
                self.askingDaimon = false
            }
        }
    }

    private func prismBox(title: String, text: String) -> some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(title)
                .font(.system(size: 10, weight: .semibold))
                .tracking(1.4)
                .foregroundStyle(DaimonTheme.champagneGold.opacity(0.85))
            Text(text)
                .font(.system(size: 13))
                .foregroundStyle(DaimonTheme.xuanPaper)
                .lineSpacing(3)
        }
        .padding(12)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(RoundedRectangle(cornerRadius: 12).fill(DaimonTheme.obsidianRaised))
    }

    private func pillarColumn(label: String, pillar: BaZiPillar) -> some View {
        VStack(spacing: 4) {
            Text(label)
                .font(.system(size: 10))
                .foregroundStyle(DaimonTheme.subtleInk)
            Text(pillar.stem)
                .font(.system(size: 22, weight: .bold, design: .serif))
                .foregroundStyle(DaimonTheme.mineralColor(for: pillar.stemElement.en))
            Text(pillar.branch)
                .font(.system(size: 22, weight: .bold, design: .serif))
                .foregroundStyle(DaimonTheme.mineralColor(for: pillar.branchElement.en))
            Text(isZh ? pillar.changShengZh : pillar.changShengEn)
                .font(.system(size: 10))
                .foregroundStyle(DaimonTheme.mutedPaper)
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, 10)
        .background(RoundedRectangle(cornerRadius: 12).fill(DaimonTheme.obsidianRaised))
    }
}
