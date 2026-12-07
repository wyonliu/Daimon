import SwiftUI
import CoreLocation
import DaimonCore

@MainActor
public final class LiveCompassHeadingObserver: NSObject, ObservableObject, CLLocationManagerDelegate {
    @Published public var headingDegrees: Double = 180.0
    @Published public var sensorActive: Bool = false

    private let manager = CLLocationManager()
    private var lastPrimeLockedSector: String = ""

    public override init() {
        super.init()
        manager.delegate = self
        manager.headingFilter = 2.0
    }

    public func start() {
        #if os(iOS)
        if CLLocationManager.headingAvailable() {
            manager.startUpdatingHeading()
            sensorActive = true
        }
        #endif
    }

    public func stop() {
        #if os(iOS)
        manager.stopUpdatingHeading()
        sensorActive = false
        #endif
    }

    #if os(iOS)
    nonisolated public func locationManager(_ manager: CLLocationManager, didUpdateHeading newHeading: CLHeading) {
        let deg = newHeading.trueHeading >= 0 ? newHeading.trueHeading : newHeading.magneticHeading
        Task { @MainActor in
            self.headingDegrees = deg
        }
    }
    #endif

    public func checkPrimeHaptic(sector: Period9SectorReading) {
        if sector.tier == "prime" && sector.directionEn != lastPrimeLockedSector {
            lastPrimeLockedSector = sector.directionEn
            DaimonHaptics.shared.compassPrimeLock()
        } else if sector.tier != "prime" {
            lastPrimeLockedSector = ""
        }
    }
}

public struct DecisionStudioView: View {
    public enum Module: String, CaseIterable {
        case career, compass, naming
    }

    public let chart: BaZiChart
    public let isZh: Bool
    @ObservedObject public var store: DaimonStoreManager
    @StateObject private var compassObserver = LiveCompassHeadingObserver()
    @State private var activeModule: Module = .compass
    @State private var selectedNamingMode: Int = 0

    public init(chart: BaZiChart, isZh: Bool, store: DaimonStoreManager) {
        self.chart = chart
        self.isZh = isZh
        self.store = store
    }

    public var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 18) {
                VStack(alignment: .leading, spacing: 4) {
                    Text("REALITY DECISION STUDIO")
                        .font(.system(size: 10, weight: .semibold))
                        .tracking(1.8)
                        .foregroundStyle(DaimonTheme.champagneGold)
                    Text(isZh ? "重大抉擇與九運空間羅盤" : "High-Stakes Decisions & Spatial Compass")
                        .font(.system(size: 22, weight: .bold, design: .serif))
                        .foregroundStyle(DaimonTheme.xuanPaper)
                }

                Picker("Module", selection: $activeModule) {
                    Text(isZh ? "九運實景羅盤" : "Period-9 Compass").tag(Module.compass)
                    Text(isZh ? "跳槽／創業擇時" : "Career Timing").tag(Module.career)
                    Text(isZh ? "雙語喜用賜名" : "Naming Atelier").tag(Module.naming)
                }
                .pickerStyle(.segmented)

                switch activeModule {
                case .compass:
                    period9CompassSection
                case .career:
                    careerTimingSection
                case .naming:
                    namingAtelierSection
                }
            }
            .padding(18)
        }
        .background(DaimonTheme.obsidian.ignoresSafeArea())
        .onAppear { compassObserver.start() }
        .onDisappear { compassObserver.stop() }
    }

    private var period9CompassSection: some View {
        let eval = DaimonSynthesisEngine.evaluatePeriod9Compass(
            favorable: chart.favorableElements,
            headingDegrees: compassObserver.headingDegrees
        )

        return VStack(alignment: .leading, spacing: 14) {
            HStack {
                Text(isZh ? "三元九運（2024–2043 離火九運）× 喜用方位" : "PERIOD-9 LI FIRE ERA × FAVORABLE SECTORS")
                    .font(.system(size: 10, weight: .semibold))
                    .tracking(1.4)
                    .foregroundStyle(DaimonTheme.champagneGold)
                Spacer()
                Text(compassObserver.sensorActive ? (isZh ? "陀螺儀已連線" : "LIVE GYRO") : (isZh ? "手動校準" : "MANUAL DIAL"))
                    .font(.system(size: 10, design: .monospaced))
                    .foregroundStyle(DaimonTheme.paleGold)
            }

            VStack(spacing: 8) {
                Text(String(format: "%.0f°", compassObserver.headingDegrees))
                    .font(.system(size: 44, weight: .bold, design: .monospaced))
                    .foregroundStyle(DaimonTheme.paleGold)
                Text(isZh
                     ? "\(eval.facing.directionZh)（\(eval.facing.trigram)宮 · \(eval.facing.period9StarZh)）"
                     : "\(eval.facing.directionEn) (\(eval.facing.period9StarEn))")
                    .font(.system(size: 15, weight: .semibold, design: .serif))
                    .foregroundStyle(DaimonTheme.xuanPaper)
                Text(isZh ? eval.facing.guidanceZh : eval.facing.guidanceEn)
                    .font(.system(size: 12))
                    .multilineTextAlignment(.center)
                    .foregroundStyle(DaimonTheme.mutedPaper)

                Slider(value: $compassObserver.headingDegrees, in: 0...359, step: 1)
                    .tint(DaimonTheme.champagneGold)
                    .onChange(of: compassObserver.headingDegrees) { _, _ in
                        compassObserver.checkPrimeHaptic(sector: eval.facing)
                    }
            }
            .padding(14)
            .background(RoundedRectangle(cornerRadius: 14).fill(DaimonTheme.obsidianRaised))

            LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())], spacing: 8) {
                ForEach(eval.allSectors) { sec in
                    HStack {
                        VStack(alignment: .leading, spacing: 2) {
                            Text(isZh ? sec.directionZh : sec.directionEn)
                                .font(.system(size: 13, weight: .semibold))
                                .foregroundStyle(sec.tier == "prime" ? DaimonTheme.paleGold : DaimonTheme.xuanPaper)
                            Text(isZh ? sec.period9StarZh : sec.period9StarEn)
                                .font(.system(size: 10))
                                .foregroundStyle(DaimonTheme.subtleInk)
                        }
                        Spacer()
                        Text("\(sec.score)")
                            .font(.system(size: 12, weight: .bold, design: .monospaced))
                            .foregroundStyle(sec.tier == "prime" ? DaimonTheme.champagneGold : DaimonTheme.mutedPaper)
                    }
                    .padding(10)
                    .background(
                        RoundedRectangle(cornerRadius: 10)
                            .fill(sec.tier == "prime" ? DaimonTheme.champagneGold.opacity(0.12) : DaimonTheme.obsidianRaised)
                    )
                }
            }
        }
        .quietLuxuryCard(highlighted: true)
    }

    private var careerTimingSection: some View {
        let currentYear = Calendar.current.component(.year, from: Date())
        let upcoming = chart.annualTimeline.filter { $0.year >= currentYear }.prefix(4)
        let fav = chart.favorableElements.map { isZh ? $0.zh : $0.en }.joined(separator: " / ")

        return VStack(alignment: .leading, spacing: 14) {
            Text(isZh ? "Offer 談判・跳槽換道・創業立項窗口" : "Career Pivot, Offer & Venture Timing")
                .font(.system(size: 16, weight: .bold, design: .serif))
                .foregroundStyle(DaimonTheme.xuanPaper)

            Text(isZh
                 ? "你的本命喜用通道為「\(fav)」。主升年份宜公開爭取高職級授權與新市場；換道或蓄能年份宜鎖定確定性現金流。"
                 : "Your favorable leverage channels are \(fav). Press negotiations during Surge windows; protect downside liquidity during Pivot/Conserve cycles.")
                .font(.system(size: 13))
                .foregroundStyle(DaimonTheme.mutedPaper)

            ForEach(Array(upcoming)) { node in
                HStack {
                    VStack(alignment: .leading, spacing: 2) {
                        Text("\(String(node.year)) · \(node.ganZhi)")
                            .font(.system(size: 14, weight: .bold, design: .monospaced))
                            .foregroundStyle(DaimonTheme.paleGold)
                        Text(isZh ? node.headlineZh : node.headlineEn)
                            .font(.system(size: 12))
                            .foregroundStyle(DaimonTheme.xuanPaper)
                    }
                    Spacer()
                    Text("\(node.score)")
                        .font(.system(size: 13, weight: .bold, design: .monospaced))
                        .foregroundStyle(DaimonTheme.champagneGold)
                }
                .padding(10)
                .background(RoundedRectangle(cornerRadius: 10).fill(DaimonTheme.obsidianRaised))
            }

            if !store.hasUnlocked(skuID: "career-pivot"),
               let sku = DaimonProductSKU.catalog.first(where: { $0.id == "career-pivot" }) {
                Button {
                    Task { _ = await store.purchase(sku: sku) }
                } label: {
                    Text(isZh ? "單次解鎖 6 個月精確流月談判籌碼報告 ($6.99)" : "Unlock 6-Month Rolling Career Dossier ($6.99)")
                        .font(.system(size: 13, weight: .semibold))
                        .foregroundStyle(DaimonTheme.obsidian)
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 12)
                        .background(DaimonTheme.goldLinearGradient)
                        .clipShape(RoundedRectangle(cornerRadius: 12))
                }
            }
        }
        .quietLuxuryCard()
    }

    private var namingAtelierSection: some View {
        let primaryFav = chart.favorableElements.first ?? .metal
        let execNames: [(String, String, String)] = {
            switch primaryFav {
            case .wood:  return [("Rowan", "Upward resilience & quiet authority", "蒼木向上之韌性與沉穩定力"), ("Sylvan", "Organic strategic growth", "生機綿長、順勢破局")]
            case .fire:  return [("Lucian", "Clear solar conviction", "光明篤定、穿透迷霧"), ("Aurelia", "Warm catalytic presence", "溫潤赤金、離火當旺")]
            case .earth: return [("Jude", "Institutional trust & permanence", "厚土載物、極高信任感"), ("Terra", "Grounded compounding anchor", "穩健築底、長線複利")]
            case .metal: return [("Claire", "Crystalline precision & discernment", "澄澈如鑽、審美與決斷兼備"), ("Sterling", "Uncompromising standard", "淬火純金、一錘定音")]
            case .water: return [("Caspian", "Deep panoramic intelligence", "滄海縱橫、跨界統籌"), ("Mira", "Deep-water foresight", "靜水流深、先知型直覺")]
            }
        }()

        return VStack(alignment: .leading, spacing: 14) {
            HStack {
                Text(isZh ? "本命喜用神（\(primaryFav.zh)）雙語賜名館" : "Favorable-\(primaryFav.en) Naming Atelier")
                    .font(.system(size: 16, weight: .bold, design: .serif))
                    .foregroundStyle(DaimonTheme.xuanPaper)
                Spacer()
            }

            ForEach(execNames, id: \.0) { item in
                VStack(alignment: .leading, spacing: 4) {
                    HStack {
                        Text(item.0)
                            .font(.system(size: 17, weight: .bold, design: .serif))
                            .foregroundStyle(DaimonTheme.paleGold)
                        Spacer()
                        Text("\(primaryFav.sigil) \(primaryFav.en)")
                            .font(.system(size: 11, design: .monospaced))
                            .foregroundStyle(DaimonTheme.champagneGold)
                    }
                    Text(isZh ? item.2 : item.1)
                        .font(.system(size: 12))
                        .foregroundStyle(DaimonTheme.mutedPaper)
                }
                .padding(12)
                .background(RoundedRectangle(cornerRadius: 12).fill(DaimonTheme.obsidianRaised))
            }

            if !store.hasUnlocked(skuID: "naming-atelier"),
               let sku = DaimonProductSKU.catalog.first(where: { $0.id == "naming-atelier" }) {
                Button {
                    Task { _ = await store.purchase(sku: sku) }
                } label: {
                    Text(isZh ? "解鎖古雅中文名／高管英文名／九運品牌名全案 ($8.99)" : "Unlock Full Bilingual & Brand Naming Dossier ($8.99)")
                        .font(.system(size: 13, weight: .semibold))
                        .foregroundStyle(DaimonTheme.obsidian)
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 12)
                        .background(DaimonTheme.goldLinearGradient)
                        .clipShape(RoundedRectangle(cornerRadius: 12))
                }
            }
        }
        .quietLuxuryCard()
    }
}
