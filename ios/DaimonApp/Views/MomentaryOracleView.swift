import SwiftUI
import DaimonCore

public struct MomentaryOracleView: View {
    public let chart: BaZiChart
    public let isZh: Bool

    @State private var question: String = ""
    @State private var uncutMode: Bool = true
    @State private var isPressing: Bool = false
    @State private var chargeProgress: CGFloat = 0
    @State private var castResult: MomentaryHexagramCast?

    public init(chart: BaZiChart, isZh: Bool) {
        self.chart = chart
        self.isZh = isZh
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

                    VStack(spacing: 18) {
                        TextField(
                            isZh ? "寫下此刻糾結之事（如：今晚該不該主動發訊息？）" : "What are you torn on right now?",
                            text: $question
                        )
                        .textFieldStyle(.plain)
                        .padding(12)
                        .background(RoundedRectangle(cornerRadius: 12).fill(DaimonTheme.obsidianRaised))
                        .foregroundStyle(DaimonTheme.xuanPaper)

                        // Tactile Hold-to-Cast Astrolabe Seal
                        Button {
                            DaimonHaptics.shared.sanctuarySealConfirmed()
                            castResult = DaimonAddictionEngines.castMomentaryOracle(chart: chart, question: question)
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
                                    Text("課")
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
                    }
                    .quietLuxuryCard()

                    if let res = castResult {
                        VStack(alignment: .leading, spacing: 14) {
                            HStack {
                                VStack(alignment: .leading, spacing: 4) {
                                    Text("\(res.momentHourGanZhi)時 · 第 \(res.movingLine) 爻動")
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
                                    Text("\(res.nextGoldenWindowGanZhi)時 · \(res.nextGoldenWindowSpan)")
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
}
