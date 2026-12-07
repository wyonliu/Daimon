import SwiftUI
import DaimonCore

public struct BondSynastryView: View {
    public let userChart: BaZiChart
    public let userName: String
    public let isZh: Bool
    @ObservedObject public var store: DaimonStoreManager

    @State private var mode: BondRelationshipMode = .romantic
    @State private var partnerName: String = "Alex"
    @State private var partnerBirthDate: Date = {
        var c = DateComponents()
        c.year = 1993; c.month = 11; c.day = 8
        return Calendar.current.date(from: c) ?? Date()
    }()
    @State private var partnerGender: BaZiEngine.Gender = .male
    @State private var report: BondSynastryReport?

    public init(userChart: BaZiChart, userName: String, isZh: Bool, store: DaimonStoreManager, initialMode: BondRelationshipMode = .romantic) {
        self.userChart = userChart
        self.userName = userName
        self.isZh = isZh
        self.store = store
        self._mode = State(initialValue: initialMode)
    }

    public var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 18) {
                // Header
                VStack(alignment: .leading, spacing: 4) {
                    Text("DAIMON BOND · 1-TO-1 SYNASTRY")
                        .font(.system(size: 10, weight: .semibold))
                        .tracking(1.8)
                        .foregroundStyle(DaimonTheme.champagneGold)
                    Text(isZh ? "雙人羈絆與十年大運同頻率" : "Dual Chemistry & 10-Year Timing Sync")
                        .font(.system(size: 22, weight: .bold, design: .serif))
                        .foregroundStyle(DaimonTheme.xuanPaper)
                }

                // 4 Relationship Modes
                HStack(spacing: 6) {
                    ForEach(BondRelationshipMode.allCases, id: \.rawValue) { m in
                        Button {
                            mode = m
                            DaimonHaptics.shared.timelineTick()
                            recomputeBond()
                        } label: {
                            Text(isZh ? m.labelZh : m.labelEn)
                                .font(.system(size: 12, weight: mode == m ? .semibold : .regular))
                                .padding(.vertical, 8)
                                .frame(maxWidth: .infinity)
                                .background(
                                    RoundedRectangle(cornerRadius: 10)
                                        .fill(mode == m ? DaimonTheme.champagneGold.opacity(0.2) : DaimonTheme.obsidianCard)
                                )
                                .overlay(
                                    RoundedRectangle(cornerRadius: 10)
                                        .strokeBorder(mode == m ? DaimonTheme.champagneGold : Color.white.opacity(0.08))
                                )
                                .foregroundStyle(mode == m ? DaimonTheme.paleGold : DaimonTheme.mutedPaper)
                        }
                        .buttonStyle(.plain)
                    }
                }

                // Partner Input Card
                VStack(alignment: .leading, spacing: 12) {
                    TextField(isZh ? "對方的名字／代號" : "Their Name", text: $partnerName)
                        .textFieldStyle(.plain)
                        .padding(10)
                        .background(RoundedRectangle(cornerRadius: 10).fill(DaimonTheme.obsidianRaised))
                        .foregroundStyle(DaimonTheme.xuanPaper)

                    DatePicker(isZh ? "對方生日" : "Their Birthday", selection: $partnerBirthDate, displayedComponents: [.date])
                        .colorScheme(.dark)
                        .tint(DaimonTheme.champagneGold)

                    Button {
                        recomputeBond()
                        DaimonHaptics.shared.sanctuarySealConfirmed()
                    } label: {
                        Text(isZh ? "立即推演雙人磁場與大運節奏" : "Reveal Bond & Decade Sync")
                            .font(.system(size: 14, weight: .semibold))
                            .foregroundStyle(DaimonTheme.obsidian)
                            .frame(maxWidth: .infinity)
                            .padding(.vertical, 13)
                            .background(DaimonTheme.goldLinearGradient)
                            .clipShape(RoundedRectangle(cornerRadius: 12, style: .continuous))
                    }

                    ShareLink(
                        item: URL(string: "\(DaimonReleaseInfo.bondBaseURL)?mode=\(mode.rawValue)")!,
                        message: Text(isZh ? "\(userName) 邀你在 Daimon 測試十年大運同頻率" : "\(userName) invited you to check your 10-year timing sync on Daimon")
                    ) {
                        Text(isZh ? "發送 5 秒免登入私密合盤連結給 TA" : "Send 5-Second Viral Bond Link")
                            .font(.system(size: 12, weight: .medium))
                            .foregroundStyle(DaimonTheme.champagneGold)
                            .frame(maxWidth: .infinity)
                            .padding(.vertical, 10)
                            .overlay(RoundedRectangle(cornerRadius: 12).strokeBorder(DaimonTheme.champagneGold.opacity(0.35)))
                    }
                }
                .quietLuxuryCard()

                // Result Card
                if let res = report {
                    VStack(alignment: .leading, spacing: 14) {
                        HStack {
                            Text("\(userName) × \(partnerName)")
                                .font(.system(size: 18, weight: .bold, design: .serif))
                                .foregroundStyle(DaimonTheme.xuanPaper)
                            Spacer()
                            Text("\(res.overallScore)")
                                .font(.system(size: 28, weight: .bold, design: .serif))
                                .foregroundStyle(DaimonTheme.paleGold)
                        }

                        // Decade Timing Sync Meter
                        VStack(alignment: .leading, spacing: 6) {
                            HStack {
                                Text(isZh ? "當下十年大運節奏同步率" : "10-Year Decade Timing Sync")
                                    .font(.system(size: 11, weight: .semibold))
                                    .foregroundStyle(DaimonTheme.champagneGold)
                                Spacer()
                                Text("\(res.decadeTimingSyncScore)%")
                                    .font(.system(size: 13, weight: .bold, design: .monospaced))
                                    .foregroundStyle(DaimonTheme.paleGold)
                            }
                            GeometryReader { geo in
                                ZStack(alignment: .leading) {
                                    Capsule().fill(Color.white.opacity(0.06))
                                    Capsule()
                                        .fill(DaimonTheme.goldLinearGradient)
                                        .frame(width: geo.size.width * CGFloat(res.decadeTimingSyncScore) / 100.0)
                                }
                            }
                            .frame(height: 7)
                            Text(isZh ? res.timingSyncHeadlineZh : res.timingSyncHeadlineEn)
                                .font(.system(size: 12))
                                .foregroundStyle(DaimonTheme.xuanPaper)
                        }
                        .padding(12)
                        .background(RoundedRectangle(cornerRadius: 12).fill(DaimonTheme.obsidianRaised))

                        // Free Spark + Icebreaker
                        VStack(alignment: .leading, spacing: 4) {
                            Text(isZh ? "第一眼宿命引力 · SPARK" : "MAGNETIC SPARK")
                                .font(.system(size: 10, weight: .semibold))
                                .tracking(1.4)
                                .foregroundStyle(DaimonTheme.champagneGold)
                            Text(isZh ? res.sparkZh : res.sparkEn)
                                .font(.system(size: 13))
                                .foregroundStyle(DaimonTheme.xuanPaper)
                        }

                        VStack(alignment: .leading, spacing: 4) {
                            Text(isZh ? "破冰深聊題 · ICEBREAKER" : "ICEBREAKER QUESTION")
                                .font(.system(size: 10, weight: .semibold))
                                .tracking(1.4)
                                .foregroundStyle(DaimonTheme.champagneGold)
                            Text(isZh ? res.icebreakerZh : res.icebreakerEn)
                                .font(.system(size: 13))
                                .italic()
                                .foregroundStyle(DaimonTheme.mutedPaper)
                        }

                        // StoreKit 2 $3.99 Micro-Unlock Gate for Minefield & Repair Script
                        if store.hasUnlocked(skuID: "bond-deep") {
                            Divider().overlay(Color.white.opacity(0.08))
                            VStack(alignment: .leading, spacing: 4) {
                                Text(isZh ? "隱性暗礁雷區 · MINEFIELD" : "HIDDEN MINEFIELD")
                                    .font(.system(size: 10, weight: .semibold))
                                    .foregroundStyle(DaimonTheme.fireCinnabar)
                                Text(isZh ? res.minefieldZh : res.minefieldEn)
                                    .font(.system(size: 13))
                                    .foregroundStyle(DaimonTheme.xuanPaper)
                            }
                            VStack(alignment: .leading, spacing: 4) {
                                Text(isZh ? "冷戰破局錦囊 · REPAIR PROTOCOL" : "STALEMATE REPAIR PROTOCOL")
                                    .font(.system(size: 10, weight: .semibold))
                                    .foregroundStyle(DaimonTheme.woodMineral)
                                Text(isZh ? res.stalemateRepairZh : res.stalemateRepairEn)
                                    .font(.system(size: 13))
                                    .foregroundStyle(DaimonTheme.xuanPaper)
                            }
                        } else if let bondSKU = DaimonProductSKU.catalog.first(where: { $0.id == "bond-deep" }) {
                            VStack(alignment: .leading, spacing: 8) {
                                HStack {
                                    Text(isZh ? "已檢出隱性摩擦暗礁與冷戰破局法" : "Hidden Minefield & Repair Script Locked")
                                        .font(.system(size: 12, weight: .semibold))
                                        .foregroundStyle(DaimonTheme.paleGold)
                                    Spacer()
                                    Text("$3.99")
                                        .font(.system(size: 13, weight: .bold, design: .monospaced))
                                        .foregroundStyle(DaimonTheme.champagneGold)
                                }
                                Button {
                                    Task { _ = await store.purchase(sku: bondSKU) }
                                } label: {
                                    Text(isZh ? "一鍵微購解鎖完整雙人報告 ($3.99)" : "One-Tap Unlock Full Bond Dossier ($3.99)")
                                        .font(.system(size: 13, weight: .semibold))
                                        .foregroundStyle(DaimonTheme.obsidian)
                                        .frame(maxWidth: .infinity)
                                        .padding(.vertical, 11)
                                        .background(DaimonTheme.goldLinearGradient)
                                        .clipShape(RoundedRectangle(cornerRadius: 10, style: .continuous))
                                }
                            }
                            .padding(12)
                            .background(RoundedRectangle(cornerRadius: 12).fill(DaimonTheme.champagneGold.opacity(0.09)))
                        }
                    }
                    .quietLuxuryCard(highlighted: true)
                }
            }
            .padding(18)
        }
        .background(DaimonTheme.obsidian.ignoresSafeArea())
        .onAppear { recomputeBond() }
    }

    private func recomputeBond() {
        let c = Calendar.current.dateComponents([.year, .month, .day], from: partnerBirthDate)
        let partnerChart = BaZiEngine.calculate(
            year: c.year ?? 1993, month: c.month ?? 11, day: c.day ?? 8,
            hour: 12, gender: partnerGender
        )
        report = DaimonSynthesisEngine.analyzeBond(chartA: userChart, chartB: partnerChart, mode: mode)
    }
}
