import SwiftUI
import DaimonCore
#if canImport(WidgetKit)
import WidgetKit
#endif

public struct DailyQiCompassView: View {
    public let chart: BaZiChart
    public let isZh: Bool
    @State private var selectedShichenIdx: Int = 0
    @State private var accuracyRating: Int = 0
    @State private var reflectionNote: String = ""
    @State private var checkedInToday: Bool = false
    @State private var streakDays: Int = 1

    public init(chart: BaZiChart, isZh: Bool) {
        self.chart = chart
        self.isZh = isZh
    }

    private var snapshot: DailyWidgetSnapshot {
        DaimonSynthesisEngine.buildDailyQiSnapshot(for: chart, date: Date(), streakDays: streakDays)
    }

    public var body: some View {
        let data = snapshot
        ScrollView {
            VStack(alignment: .leading, spacing: 18) {
                // Header: Pillar + Score
                HStack(alignment: .center) {
                    VStack(alignment: .leading, spacing: 4) {
                        Text(data.dateISO)
                            .font(.system(size: 11, weight: .medium, design: .monospaced))
                            .foregroundStyle(DaimonTheme.subtleInk)
                        HStack(spacing: 10) {
                            Text(data.dayGanZhi)
                                .font(.system(size: 36, weight: .bold, design: .serif))
                                .foregroundStyle(DaimonTheme.paleGold)
                            Text(isZh ? "\(data.tenGodZh)主事" : "\(data.tenGodEn) Day")
                                .font(.system(size: 13, weight: .medium))
                                .foregroundStyle(DaimonTheme.mutedPaper)
                        }
                    }
                    Spacer()
                    VStack(alignment: .trailing, spacing: 2) {
                        Text("\(data.overallScore)")
                            .font(.system(size: 32, weight: .bold, design: .serif))
                            .foregroundStyle(DaimonTheme.champagneGold)
                        Text(isZh ? "氣機指數" : "Qi Index")
                            .font(.system(size: 10))
                            .foregroundStyle(DaimonTheme.subtleInk)
                    }
                }
                .quietLuxuryCard(highlighted: true)

                // 1-Line Action & Avoid Anchors + Interpersonal Weather
                VStack(alignment: .leading, spacing: 14) {
                    anchorRow(
                        sigil: "◈",
                        label: isZh ? "今日行動錨點 · ACTION ANCHOR" : "TODAY’S ACTION ANCHOR",
                        body: isZh ? data.actionAnchorZh : data.actionAnchorEn,
                        accent: DaimonTheme.champagneGold
                    )
                    Divider().overlay(Color.white.opacity(0.06))
                    anchorRow(
                        sigil: "△",
                        label: isZh ? "避坑紅線 · FRICTION GUARDRAIL" : "FRICTION GUARDRAIL",
                        body: isZh ? data.avoidAnchorZh : data.avoidAnchorEn,
                        accent: DaimonTheme.mutedPaper
                    )
                    Divider().overlay(Color.white.opacity(0.06))
                    anchorRow(
                        sigil: "○",
                        label: isZh ? "人際氣場提示 · INTERPERSONAL WEATHER" : "INTERPERSONAL WEATHER",
                        body: isZh ? data.interpersonalZh : data.interpersonalEn,
                        accent: DaimonTheme.paleGold
                    )
                }
                .quietLuxuryCard()

                // 12-Shichen Intraday Energy Tide
                VStack(alignment: .leading, spacing: 14) {
                    HStack {
                        Text(isZh ? "十二時辰能量潮汐" : "12-SHICHEN INTRADAY TIDE")
                            .font(.system(size: 11, weight: .semibold))
                            .tracking(1.6)
                            .foregroundStyle(DaimonTheme.champagneGold)
                        Spacer()
                        if data.shichenCurve.indices.contains(selectedShichenIdx) {
                            Text(data.shichenCurve[selectedShichenIdx].span)
                                .font(.system(size: 11, design: .monospaced))
                                .foregroundStyle(DaimonTheme.paleGold)
                        }
                    }

                    HStack(alignment: .bottom, spacing: 6) {
                        ForEach(Array(data.shichenCurve.enumerated()), id: \.offset) { idx, slot in
                            Button {
                                selectedShichenIdx = idx
                                DaimonHaptics.shared.timelineTick()
                            } label: {
                                VStack(spacing: 6) {
                                    RoundedRectangle(cornerRadius: 4)
                                        .fill(slot.state == "peak" ? DaimonTheme.champagneGold : slot.state == "steady" ? DaimonTheme.mutedPaper.opacity(0.55) : DaimonTheme.subtleInk.opacity(0.3))
                                        .frame(height: CGFloat(max(18, slot.score)) * 0.85)
                                        .overlay(
                                            RoundedRectangle(cornerRadius: 4)
                                                .strokeBorder(idx == selectedShichenIdx ? DaimonTheme.paleGold : .clear, lineWidth: 1.2)
                                        )
                                    Text(slot.branch)
                                        .font(.system(size: 11, weight: idx == selectedShichenIdx ? .bold : .regular, design: .serif))
                                        .foregroundStyle(idx == selectedShichenIdx ? DaimonTheme.paleGold : DaimonTheme.subtleInk)
                                }
                                .frame(maxWidth: .infinity)
                            }
                            .buttonStyle(.plain)
                        }
                    }
                    .frame(height: 105, alignment: .bottom)

                    if data.shichenCurve.indices.contains(selectedShichenIdx) {
                        let active = data.shichenCurve[selectedShichenIdx]
                        Text("\(active.ganZhi) (\(active.span)) · \(isZh ? active.cueZh : active.cueEn)")
                            .font(.system(size: 12))
                            .foregroundStyle(DaimonTheme.xuanPaper)
                            .padding(10)
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .background(RoundedRectangle(cornerRadius: 10).fill(DaimonTheme.obsidianRaised))
                    }
                }
                .quietLuxuryCard()

                // Closed-Loop Evening Resonance Check-In (Syncs to WidgetKit App Group)
                VStack(alignment: .leading, spacing: 12) {
                    Text(isZh ? "晚間應驗印證打卡（閉環反哺守護靈記憶）" : "EVENING RESONANCE CHECK-IN")
                        .font(.system(size: 11, weight: .semibold))
                        .tracking(1.6)
                        .foregroundStyle(DaimonTheme.champagneGold)

                    if checkedInToday {
                        Text(isZh ? "今日氣機已歸檔，桌面與鎖屏靈籤小組件已同步更新。" : "Logged to your Resonance Memory & synced to Lock Screen widgets.")
                            .font(.system(size: 13))
                            .foregroundStyle(DaimonTheme.paleGold)
                    } else {
                        HStack(spacing: 10) {
                            ForEach(1...5, id: \.self) { star in
                                Button {
                                    accuracyRating = star
                                    DaimonHaptics.shared.timelineTick()
                                } label: {
                                    Text("◈")
                                        .font(.system(size: 20))
                                        .foregroundStyle(star <= accuracyRating ? DaimonTheme.champagneGold : DaimonTheme.subtleInk.opacity(0.4))
                                }
                                .buttonStyle(.plain)
                            }
                            Spacer()
                            Text(isZh ? "今日準確度" : "Resonance")
                                .font(.system(size: 11))
                                .foregroundStyle(DaimonTheme.subtleInk)
                        }

                        TextField(isZh ? "一句話記下今日實際應驗之事…" : "One-line note on what actually unfolded…", text: $reflectionNote)
                            .textFieldStyle(.plain)
                            .padding(10)
                            .background(RoundedRectangle(cornerRadius: 10).fill(DaimonTheme.obsidianRaised))
                            .foregroundStyle(DaimonTheme.xuanPaper)

                        Button {
                            persistSnapshotToWidgetGroup(data)
                            checkedInToday = true
                            streakDays += 1
                            DaimonHaptics.shared.sanctuarySealConfirmed()
                        } label: {
                            Text(isZh ? "封存今日印證並同步鎖屏靈籤" : "Seal Check-In & Sync Lock Screen Widget")
                                .font(.system(size: 13, weight: .semibold))
                                .foregroundStyle(DaimonTheme.obsidian)
                                .frame(maxWidth: .infinity)
                                .padding(.vertical, 12)
                                .background(DaimonTheme.goldLinearGradient)
                                .clipShape(RoundedRectangle(cornerRadius: 12, style: .continuous))
                        }
                    }
                }
                .quietLuxuryCard()
            }
            .padding(18)
        }
        .background(DaimonTheme.obsidian.ignoresSafeArea())
        .onAppear {
            if let cur = data.shichenCurve.firstIndex(where: \.isCurrent) {
                selectedShichenIdx = cur
            }
            persistSnapshotToWidgetGroup(data)
        }
    }

    private func anchorRow(sigil: String, label: String, body: String, accent: Color) -> some View {
        HStack(alignment: .top, spacing: 10) {
            Text(sigil)
                .font(.system(size: 14))
                .foregroundStyle(accent)
                .padding(.top, 2)
            VStack(alignment: .leading, spacing: 3) {
                Text(label)
                    .font(.system(size: 10, weight: .semibold))
                    .tracking(1.4)
                    .foregroundStyle(accent)
                Text(body)
                    .font(.system(size: 13))
                    .foregroundStyle(DaimonTheme.xuanPaper)
                    .lineSpacing(3)
            }
        }
    }

    private func persistSnapshotToWidgetGroup(_ snap: DailyWidgetSnapshot) {
        guard let encoded = try? JSONEncoder().encode(snap),
              let shared = UserDefaults(suiteName: DaimonReleaseInfo.appGroupIdentifier) else { return }
        shared.set(encoded, forKey: "daimon.widget.dailySnapshot")
        #if canImport(WidgetKit)
        WidgetCenter.shared.reloadAllTimelines()
        #endif
    }
}
