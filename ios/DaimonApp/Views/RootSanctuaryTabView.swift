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
    @AppStorage(DaimonAPIClient.cloudAIConsentKey) private var cloudAIConsented: Bool = false
    @State private var showDeleteConfirm: Bool = false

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

                VowSanctuaryView(chart: chart, isZh: isZh)
                    .tabItem {
                        Label(isZh ? "心願迴響" : "Vows", systemImage: "waveform.and.magnifyingglass")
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

                NatalAtlasTimelineView(chart: chart, astrolabe: astrolabe, evidence: evidence, isZh: isZh)
                    .tabItem {
                        Label(isZh ? "本命大運" : "Atlas", systemImage: "sparkles")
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
                        Text("DAIMON SANCTUARY · v\(DaimonReleaseInfo.appStoreReleaseVersion)")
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

                // Momentary Oracle Quick Card inside Sanctuary
                NavigationLinkSlot(chart: chart, prof: prof, isZh: isZh)

                // 3:4 Editorial Soul Card Preview
                HStack {
                    Spacer()
                    SoulPosterCardView(userName: prof.name, chart: chart, sunSignName: sunName, isZh: isZh)
                        .scaleEffect(0.78)
                        .frame(height: 380)
                    Spacer()
                }

                // Cloud AI Processing Consent (Guideline 5.1.1(i) & 5.1.2(i))
                VStack(alignment: .leading, spacing: 10) {
                    Toggle(isOn: $cloudAIConsented) {
                        VStack(alignment: .leading, spacing: 3) {
                            Text(isZh ? "雲端守護靈深度推演授權" : "Cloud AI Bespoke Synthesis Consent")
                                .font(.system(size: 14, weight: .semibold))
                                .foregroundStyle(DaimonTheme.xuanPaper)
                            Text(isZh
                                 ? "關閉時所有真太陽時排盤、大運時間軸與五音心願靈符均 100% 於本機離線運算；開啟後僅在您主動發問時將匿名命盤摘要傳送至 daimon.quest 雲端模型生成深度文本，可隨時撤回。"
                                 : "When off, all True Solar charts, 80-year timelines, and 5-element Vow soundscapes run 100% offline on-device. When enabled, anonymized chart summaries are sent to daimon.quest AI service only when you request bespoke narrative synthesis.")
                                .font(.system(size: 11))
                                .foregroundStyle(DaimonTheme.mutedPaper)
                                .lineSpacing(2)
                        }
                    }
                    .tint(DaimonTheme.champagneGold)
                }
                .quietLuxuryCard()

                // StoreKit 2 Sanctuary Membership & Transparent Terms
                VStack(alignment: .leading, spacing: 12) {
                    Text(isZh ? "聖殿方案與購買權益" : "Sanctuary Membership & Entitlements")
                        .font(.system(size: 16, weight: .bold, design: .serif))
                        .foregroundStyle(DaimonTheme.xuanPaper)

                    if store.isStoreCatalogAvailable {
                        ForEach(DaimonProductSKU.catalog.filter { $0.kind == .subscription }) { sku in
                            if let liveProduct = store.resolvedProduct(for: sku) {
                                Button {
                                    Task { _ = await store.purchase(sku: sku) }
                                } label: {
                                    VStack(alignment: .leading, spacing: 4) {
                                        HStack {
                                            Text(liveProduct.displayName)
                                                .font(.system(size: 14, weight: .semibold))
                                                .foregroundStyle(DaimonTheme.xuanPaper)
                                            Spacer()
                                            Text(liveProduct.displayPrice)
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
                        }
                    } else {
                        Text(isZh
                             ? "◈ 創始聖殿通行狀態已啟用：本機真太陽時中西合參、80 年大運流年、雙人合盤、重大抉擇與心願聖殿五音夜聽均已完整開放使用。"
                             : "◈ Founding Sanctuary Access Active: Full True Solar natal synthesis, 80-year timeline, Dual Bond, Decision Studio, and Vow Sanctuary soundscapes are unlocked on this device.")
                            .font(.system(size: 12))
                            .foregroundStyle(DaimonTheme.paleGold)
                            .padding(12)
                            .background(RoundedRectangle(cornerRadius: 12).fill(DaimonTheme.obsidianRaised))
                    }

                    HStack(spacing: 12) {
                        Button(isZh ? "恢復購買" : "Restore Purchases") {
                            Task { await store.restorePurchases() }
                        }
                        .font(.system(size: 12, weight: .medium))
                        .foregroundStyle(DaimonTheme.champagneGold)

                        Spacer()

                        Button(isZh ? "管理訂閱" : "Manage Subscriptions") {
                            showManageSubscriptions = true
                        }
                        .font(.system(size: 12, weight: .medium))
                        .foregroundStyle(DaimonTheme.mutedPaper)
                    }
                    .padding(.top, 4)

                    HStack(spacing: 16) {
                        Link(isZh ? "隱私權政策" : "Privacy Policy", destination: URL(string: "https://daimon.quest/privacy")!)
                            .font(.system(size: 11, weight: .medium))
                            .foregroundStyle(DaimonTheme.champagneGold)
                        Link(isZh ? "使用條款 (EULA)" : "Terms of Use (EULA)", destination: URL(string: "https://daimon.quest/terms")!)
                            .font(.system(size: 11, weight: .medium))
                            .foregroundStyle(DaimonTheme.champagneGold)
                        Link(isZh ? "支援中心" : "Support", destination: URL(string: "https://daimon.quest")!)
                            .font(.system(size: 11, weight: .medium))
                            .foregroundStyle(DaimonTheme.mutedPaper)
                    }

                    Text(isZh
                         ? "本應用僅供文化自省與節律參照，不構成醫療、心理治療、法律或投資建議。"
                         : "Designed for philosophical timing reflection and journaling, never medical, psychological, legal, or financial counsel.")
                        .font(.system(size: 10))
                        .foregroundStyle(DaimonTheme.subtleInk)
                        .lineSpacing(2)
                }
                .quietLuxuryCard()

                HStack(spacing: 12) {
                    Button {
                        profile = nil
                    } label: {
                        Text(isZh ? "重新校準生辰座標" : "Recalibrate Birth Coordinates")
                            .font(.system(size: 12))
                            .foregroundStyle(DaimonTheme.mutedPaper)
                            .frame(maxWidth: .infinity)
                            .padding(.vertical, 10)
                            .background(RoundedRectangle(cornerRadius: 10).fill(DaimonTheme.obsidianRaised))
                    }
                    .buttonStyle(.plain)

                    Button {
                        showDeleteConfirm = true
                    } label: {
                        Text(isZh ? "清除本機全部資料" : "Delete All Local Data")
                            .font(.system(size: 12, weight: .medium))
                            .foregroundStyle(DaimonTheme.fireCinnabar)
                            .frame(maxWidth: .infinity)
                            .padding(.vertical, 10)
                            .background(RoundedRectangle(cornerRadius: 10).fill(DaimonTheme.obsidianRaised))
                    }
                    .buttonStyle(.plain)
                }
            }
            .padding(18)
        }
        .background(DaimonTheme.obsidian.ignoresSafeArea())
        .alert(isZh ? "確認清除本機全部生辰與心願資料？" : "Delete all local birth coordinates, vows, and voice recordings?", isPresented: $showDeleteConfirm) {
            Button(isZh ? "確認清除" : "Delete All", role: .destructive) {
                purgeAllLocalData()
            }
            Button(isZh ? "取消" : "Cancel", role: .cancel) {}
        }
        #if os(iOS)
        .manageSubscriptionsSheet(isPresented: $showManageSubscriptions)
        #endif
    }

    private func purgeAllLocalData() {
        UserDefaults.standard.removeObject(forKey: "daimon.userBirthProfile.v090")
        UserDefaults.standard.removeObject(forKey: VowSanctuaryView.storageKey)
        UserDefaults.standard.removeObject(forKey: "daimon.widget.dailySnapshot")
        UserDefaults.standard.removeObject(forKey: DaimonAPIClient.cloudAIConsentKey)
        if let base = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask).first {
            try? FileManager.default.removeItem(at: base.appendingPathComponent("DaimonVows", isDirectory: true))
        }
        profile = nil
    }
}

private struct NavigationLinkSlot: View {
    let chart: BaZiChart
    let prof: UserBirthProfile
    let isZh: Bool
    @State private var showOracleSheet = false

    var body: some View {
        Button {
            showOracleSheet = true
        } label: {
            HStack {
                VStack(alignment: .leading, spacing: 3) {
                    Text(isZh ? "此刻問事 · MOMENTARY ORACLE" : "MOMENTARY ORACLE")
                        .font(.system(size: 10, weight: .semibold, design: .monospaced))
                        .foregroundStyle(DaimonTheme.champagneGold)
                    Text(isZh ? "針對眼下具體一事起盤問策" : "Consult the Momentary Stem-Branch Oracle")
                        .font(.system(size: 14, weight: .semibold, design: .serif))
                        .foregroundStyle(DaimonTheme.xuanPaper)
                }
                Spacer()
                Image(systemName: "chevron.right")
                    .font(.system(size: 12, weight: .semibold))
                    .foregroundStyle(DaimonTheme.paleGold)
            }
            .quietLuxuryCard()
        }
        .buttonStyle(.plain)
        .sheet(isPresented: $showOracleSheet) {
            MomentaryOracleView(chart: chart, profile: prof, isZh: isZh)
        }
    }
}
