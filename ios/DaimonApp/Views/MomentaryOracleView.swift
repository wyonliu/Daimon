import SwiftUI
import DaimonCore

public struct MomentaryOracleView: View {
    public let chart: BaZiChart
    public let profile: UserBirthProfile?
    public let isZh: Bool

    @State private var question: String = ""
    @State private var uncutMode: Bool = true
    @State private var isPressing: Bool = false
    @State private var castResult: MomentaryHexagramCast?
    @State private var bespokeCounsel: String?
    @State private var loadingAI: Bool = false

    public init(chart: BaZiChart, profile: UserBirthProfile? = nil, isZh: Bool) {
        self.chart = chart
        self.profile = profile
        self.isZh = isZh
    }

    private var sampleChips: [String] {
        isZh
            ? ["今晚該不該主動發訊息打破沉默？", "這份新 Offer 我該接還是先觀望？", "現在正面攤牌是順勢還是踩雷？"]
            : ["Should I break the silence tonight?", "Take the new offer or hold steady?", "Confront this boundary now or wait?"]
    }

    public var body: some View {
        ZStack {
            DaimonTheme.obsidian.ignoresSafeArea()
            ElementalParticleVortexView(element: .water, intensity: isPressing ? 1.55 : 0.8)

            ScrollView {
                VStack(alignment: .leading, spacing: 20) {
                    HStack {
                        VStack(alignment: .leading, spacing: 4) {
                            Text("MOMENTARY SPACETIME ORACLE")
                                .font(.system(size: 10, weight: .semibold, design: .monospaced))
                                .tracking(1.8)
                                .foregroundStyle(DaimonTheme.champagneGold)
                            Text(isZh ? "此刻問事 · 梅花時空起課" : "One Dilemma. Exact Timing.")
                                .font(.system(size: 22, weight: .bold, design: .serif))
                                .foregroundStyle(DaimonTheme.xuanPaper)
                        }
                        Spacer()
                        Button {
                            uncutMode.toggle()
                            DaimonHaptics.shared.timelineTick()
                        } label: {
                            Text(uncutMode ? (isZh ? "◈ 真話手術刀" : "◈ Uncut") : (isZh ? "溫潤庇護" : "Sanctuary"))
                                .font(.system(size: 11, weight: .semibold))
                                .padding(.horizontal, 10)
                                .padding(.vertical, 6)
                                .background(Capsule().fill(uncutMode ? DaimonTheme.champagneGold.opacity(0.22) : DaimonTheme.obsidianCard))
                                .overlay(Capsule().strokeBorder(DaimonTheme.champagneGold.opacity(0.45)))
                                .foregroundStyle(DaimonTheme.paleGold)
                        }
                    }

                    VStack(alignment: .leading, spacing: 14) {
                        ScrollView(.horizontal, showsIndicators: false) {
                            HStack(spacing: 8) {
                                ForEach(sampleChips, id: \.self) { chip in
                                    Button {
                                        question = chip
                                        DaimonHaptics.shared.timelineTick()
                                    } label: {
                                        Text("✦ \(chip)")
                                            .font(.system(size: 11, weight: .medium))
                                            .padding(.horizontal, 10)
                                            .padding(.vertical, 6)
                                            .background(Capsule().fill(DaimonTheme.champagneGold.opacity(0.10)))
                                            .overlay(Capsule().strokeBorder(DaimonTheme.champagneGold.opacity(0.32)))
                                            .foregroundStyle(DaimonTheme.paleGold)
                                    }
                                    .buttonStyle(.plain)
                                }
                            }
                        }

                        TextField(
                            isZh ? "寫下此刻糾結之事…" : "What are you torn on right now?",
                            text: $question
                        )
                        .textFieldStyle(.plain)
                        .padding(12)
                        .background(RoundedRectangle(cornerRadius: 12).fill(DaimonTheme.obsidianRaised))
                        .foregroundStyle(DaimonTheme.xuanPaper)

                        HStack {
                            Spacer()
                            Button {
                                triggerCast()
                            } label: {
                                ZStack {
                                    Circle()
                                        .stroke(DaimonTheme.champagneGold.opacity(0.25), lineWidth: 2)
                                        .frame(width: 104, height: 104)
                                    Circle()
                                        .fill(DaimonTheme.obsidianRaised)
                                        .frame(width: 86, height: 86)
                                        .overlay(Circle().strokeBorder(DaimonTheme.champagneGold.opacity(0.55), lineWidth: 1.2))
                                    VStack(spacing: 3) {
                                        Text(isZh ? "課" : "◈")
                                            .font(.system(size: 28, weight: .bold, design: .serif))
                                            .foregroundStyle(DaimonTheme.paleGold)
                                        Text(isZh ? "點擊起課" : "CAST")
                                            .font(.system(size: 9, weight: .semibold, design: .monospaced))
                                            .tracking(1.6)
                                            .foregroundStyle(DaimonTheme.champagneGold)
                                    }
                                }
                            }
                            .buttonStyle(.plain)
                            .padding(.vertical, 6)
                            Spacer()
                        }
                    }
                    .quietLuxuryCard()

                    if let res = castResult {
                        VStack(alignment: .leading, spacing: 14) {
                            HStack {
                                VStack(alignment: .leading, spacing: 4) {
                                    Text(isZh ? "\(res.momentHourGanZhi)時 · 第 \(res.movingLine) 爻動" : "Solar Hour · Moving Line \(res.movingLine)")
                                        .font(.system(size: 11, weight: .medium, design: .monospaced))
                                        .foregroundStyle(DaimonTheme.champagneGold)
                                    Text(isZh ? res.hexagramTitleZh : res.hexagramTitleEn)
                                        .font(.system(size: 18, weight: .bold, design: .serif))
                                        .foregroundStyle(DaimonTheme.xuanPaper)
                                }
                                Spacer()
                                Text(res.hexagramSymbol)
                                    .font(.system(size: 40))
                                    .foregroundStyle(DaimonTheme.paleGold)
                            }

                            Text("◈ \(isZh ? res.verdictTitleZh : res.verdictTitleEn)")
                                .font(.system(size: 14, weight: .bold, design: .serif))
                                .foregroundStyle(DaimonTheme.paleGold)
                                .padding(12)
                                .frame(maxWidth: .infinity, alignment: .leading)
                                .background(RoundedRectangle(cornerRadius: 12).fill(DaimonTheme.champagneGold.opacity(0.12)))

                            if loadingAI {
                                Text(isZh ? "正在推演針對你所問之事的專屬裁決…" : "Synthesizing bespoke counsel for your question…")
                                    .font(.system(size: 12, design: .serif))
                                    .foregroundStyle(DaimonTheme.champagneGold)
                            } else if let counsel = bespokeCounsel {
                                VStack(alignment: .leading, spacing: 4) {
                                    Text(isZh ? "針對你所問之事 · 專屬裁決" : "BESPOKE COUNSEL FOR YOUR QUESTION")
                                        .font(.system(size: 10, weight: .semibold, design: .monospaced))
                                        .tracking(1.4)
                                        .foregroundStyle(DaimonTheme.champagneGold)
                                    Text(counsel)
                                        .font(.system(size: 13))
                                        .foregroundStyle(DaimonTheme.xuanPaper)
                                        .lineSpacing(4)
                                }
                                .padding(12)
                                .frame(maxWidth: .infinity, alignment: .leading)
                                .background(RoundedRectangle(cornerRadius: 12).fill(DaimonTheme.champagneGold.opacity(0.09)))
                                .overlay(RoundedRectangle(cornerRadius: 12).strokeBorder(DaimonTheme.champagneGold.opacity(0.35)))
                            }

                            Text(uncutMode
                                 ? (isZh ? res.uncutGuidanceZh : res.uncutGuidanceEn)
                                 : (isZh ? res.sanctuaryGuidanceZh : res.sanctuaryGuidanceEn))
                                .font(.system(size: 13))
                                .foregroundStyle(DaimonTheme.xuanPaper)
                                .lineSpacing(4)

                            HStack {
                                VStack(alignment: .leading, spacing: 2) {
                                    Text(isZh ? "24小時內最佳出手吉時" : "NEXT 24H GOLDEN WINDOW")
                                        .font(.system(size: 10, weight: .semibold))
                                        .tracking(1.4)
                                        .foregroundStyle(DaimonTheme.champagneGold)
                                    Text(isZh ? "\(res.nextGoldenWindowGanZhi)時 · \(res.nextGoldenWindowSpan)" : res.nextGoldenWindowSpan)
                                        .font(.system(size: 14, weight: .bold, design: .monospaced))
                                        .foregroundStyle(DaimonTheme.xuanPaper)
                                }
                                Spacer()
                                Text("+\(res.hoursUntilGoldenWindow)h")
                                    .font(.system(size: 12, weight: .bold, design: .monospaced))
                                    .foregroundStyle(DaimonTheme.paleGold)
                                    .padding(.horizontal, 10)
                                    .padding(.vertical, 5)
                                    .background(Capsule().fill(DaimonTheme.champagneGold.opacity(0.18)))
                            }
                            .padding(12)
                            .background(RoundedRectangle(cornerRadius: 12).fill(DaimonTheme.obsidianRaised))
                        }
                        .quietLuxuryCard(highlighted: true)
                    }
                }
                .padding(18)
            }
        }
    }

    private func triggerCast() {
        DaimonHaptics.shared.sanctuarySealConfirmed()
        let q = question.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty ? sampleChips[0] : question
        castResult = DaimonAddictionEngines.castMomentaryOracle(chart: chart, question: q)
        bespokeCounsel = nil
        loadingAI = true
        let zhFlag = isZh
        let uncutFlag = uncutMode
        let prof = profile
        Task {
            let reply = await DaimonAPIClient.shared.fetchBespokeOracleCounsel(
                year: prof?.year ?? 1995,
                month: prof?.month ?? 6,
                day: prof?.day ?? 15,
                hour: prof?.hour,
                isFemale: prof?.gender == .female,
                question: q,
                isZh: zhFlag,
                uncutMode: uncutFlag
            )
            await MainActor.run {
                self.bespokeCounsel = reply
                self.loadingAI = false
            }
        }
    }
}
