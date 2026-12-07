import SwiftUI
import StoreKit
import DaimonCore

public struct RootSanctuaryTabView: View {
    @Binding public var profile: UserBirthProfile?
    @Binding public var isZh: Bool
    @Binding public var selectedTab: Int
    @Binding public var deepLinkedBondMode: BondRelationshipMode
    @StateObject private var store = DaimonStoreManager.shared
    @State private var showManageSubscriptions: Bool = false

    public init(
        profile: Binding<UserBirthProfile?>,
        isZh: Binding<Bool>,
        selectedTab: Binding<Int>,
        deepLinkedBondMode: Binding<BondRelationshipMode>
    ) {
        self._profile = profile
        self._isZh = isZh
        self._selectedTab = selectedTab
        self._deepLinkedBondMode = deepLinkedBondMode
    }

    public var body: some View {
        if let prof = profile {
            let chart = BaZiEngine.calculate(
                year: prof.year, month: prof.month, day: prof.day,
                hour: prof.hour, minute: prof.minute,
                gender: prof.gender,
                longitude: prof.city?.longitude,
                standardMeridian: prof.city?.standardMeridian ?? 120.0,
                timeZoneID: prof.city?.timeZoneID,
                applyTrueSolar: prof.hour != nil && prof.city != nil
            )
            let astrolabe = WesternEphemerisEngine.calculate(
                year: prof.year, month: prof.month, day: prof.day,
                hour: prof.hour, minute: prof.minute,
                latitude: prof.city?.latitude,
                longitude: prof.city?.longitude,
                timeZoneID: prof.city?.timeZoneID
            )
            let evidence = DaimonSynthesisEngine.buildEvidenceGraph(bazi: chart, western: astrolabe)

            TabView(selection: $selectedTab) {
                DailyQiCompassView(chart: chart, isZh: isZh)
                    .tabItem {
                        Label(isZh ? "今日氣機" : "Today", systemImage: "sun.max")
                    }
                    .tag(0)

                NatalAtlasTimelineView(chart: chart, astrolabe: astrolabe, evidence: evidence, isZh: isZh)
                    .tabItem {
                        Label(isZh ? "本命大運" : "Atlas", systemImage: "sparkles")
                    }
                    .tag(1)

                BondSynastryView(
                    userChart: chart,
                    userName: prof.name,
                    isZh: isZh,
                    store: store,
                    initialMode: deepLinkedBondMode
                )
                .tabItem {
                    Label(isZh ? "羈絆星圖" : "Bond", systemImage: "heart.circle")
                }
                .tag(2)

                MomentaryOracleView(chart: chart, profile: prof, isZh: isZh)
                    .tabItem {
                        Label(isZh ? "此刻問事" : "Oracle", systemImage: "circle.dotted.circle")
                    }
                    .tag(3)

                DecisionStudioView(chart: chart, isZh: isZh, store: store)
                    .tabItem {
                        Label(isZh ? "重大抉擇" : "Studio", systemImage: "safari")
                    }
                    .tag(4)

                sanctuarySettingsTab(prof: prof, chart: chart, astrolabe: astrolabe)
                    .tabItem {
                        Label(isZh ? "聖殿" : "Sanctuary", systemImage: "seal")
                    }
                    .tag(5)
            }
            .tint(DaimonTheme.champagneGold)
            .preferredColorScheme(.dark)
            .task {
                await store.loadProducts()
            }
        }
    }

    private func sanctuarySettingsTab(prof: UserBirthProfile, chart: BaZiChart, astrolabe: WesternNatalAstrolabe) -> some View {
        let sunName = astrolabe.planets.first { $0.body == "Sun" }?.sign.en ?? "Aries"
        return ScrollView {
            VStack(alignment: .leading, spacing: 18) {
                HStack {
                    VStack(alignment: .leading, spacing: 4) {
                        Text("DAIMON SANCTUARY · v\(DaimonReleaseInfo.marketingVersion)")
                            .font(.system(size: 10, weight: .semibold, design: .monospaced))
                            .tracking(1.8)
                            .foregroundStyle(DaimonTheme.champagneGold)
                        Text(prof.name)
                            .font(.system(size: 22, weight: .bold, design: .serif))
                            .foregroundStyle(DaimonTheme.xuanPaper)
                    }
                    Spacer()
                    Button(isZh ? "切換 EN" : "切換繁中") {
                        isZh.toggle()
                        DaimonHaptics.shared.timelineTick()
                    }
                    .font(.system(size: 12, weight: .medium))
                    .foregroundStyle(DaimonTheme.paleGold)
                    .padding(.horizontal, 12)
                    .padding(.vertical, 6)
                    .overlay(Capsule().strokeBorder(DaimonTheme.champagneGold.opacity(0.4)))
                }
                .quietLuxuryCard()

                // 3:4 Editorial Soul Card Preview
                HStack {
                    Spacer()
                    SoulPosterCardView(userName: prof.name, chart: chart, sunSignName: sunName, isZh: isZh)
                        .scaleEffect(0.78)
                        .frame(height: 380)
                    Spacer()
                }

                // StoreKit 2 Sanctuary Membership & Transparent Terms
                VStack(alignment: .leading, spacing: 12) {
                    Text(isZh ? "聖殿年卡與單次微購權益" : "Sanctuary Membership & Entitlements")
                        .font(.system(size: 16, weight: .bold, design: .serif))
                        .foregroundStyle(DaimonTheme.xuanPaper)

                    ForEach(DaimonProductSKU.catalog.filter { $0.kind == .subscription }) { sku in
                        Button {
                            Task { _ = await store.purchase(sku: sku) }
                        } label: {
                            VStack(alignment: .leading, spacing: 4) {
                                HStack {
                                    Text(isZh ? sku.titleZh : sku.titleEn)
                                        .font(.system(size: 14, weight: .semibold))
                                        .foregroundStyle(DaimonTheme.xuanPaper)
                                    Spacer()
                                    Text("$\(NSDecimalNumber(decimal: sku.priceUSD).stringValue)")
                                        .font(.system(size: 14, weight: .bold, design: .monospaced))
                                        .foregroundStyle(DaimonTheme.paleGold)
                                }
                                Text(isZh ? sku.subtitleZh : sku.subtitleEn)
                                    .font(.system(size: 11))
                                    .foregroundStyle(DaimonTheme.mutedPaper)
                            }
                            .padding(12)
                            .background(RoundedRectangle(cornerRadius: 12).fill(DaimonTheme.obsidianRaised))
                        }
                        .buttonStyle(.plain)
                    }

                    HStack(spacing: 12) {
                        Button(isZh ? "恢復購買" : "Restore Purchases") {
                            Task { await store.restorePurchases() }
                        }
                        .font(.system(size: 12, weight: .medium))
                        .foregroundStyle(DaimonTheme.champagneGold)

                        Spacer()

                        Button(isZh ? "一鍵管理／取消訂閱" : "Manage / Cancel Subscription") {
                            showManageSubscriptions = true
                        }
                        .font(.system(size: 12, weight: .medium))
                        .foregroundStyle(DaimonTheme.mutedPaper)
                    }
                    .padding(.top, 4)

                    Text(isZh
                         ? "訂閱將透過 Apple ID 自動續期，隨時可在計費週期結束 24 小時前於系統設定一鍵取消。本應用僅供文化自省與節律參照，不構成醫療、心理治療、法律或投資建議。"
                         : "Subscriptions auto-renew via your Apple ID unless cancelled at least 24 hours before period end. Designed for philosophical timing reflection, never medical, psychological, legal, or financial counsel.")
                        .font(.system(size: 10))
                        .foregroundStyle(DaimonTheme.subtleInk)
                        .lineSpacing(2)
                }
                .quietLuxuryCard()

                Button {
                    profile = nil
                } label: {
                    Text(isZh ? "重新校準生辰座標" : "Recalibrate Birth Coordinates")
                        .font(.system(size: 12))
                        .foregroundStyle(DaimonTheme.subtleInk)
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 8)
                }
            }
            .padding(18)
        }
        .background(DaimonTheme.obsidian.ignoresSafeArea())
        #if os(iOS)
        .manageSubscriptionsSheet(isPresented: $showManageSubscriptions)
        #endif
    }
}
