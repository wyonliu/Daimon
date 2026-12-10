import Foundation

public enum DaimonReleaseInfo {
    /// Honest pre-1.0 engineering version (rolled back from inflated 1.5 claims).
    public static let marketingVersion = "0.9.0"
    public static let buildNumber = 90
    public static let canonicalDomain = "https://daimon.quest"
    public static let bondBaseURL = "https://daimon.quest/bond"
    public static let appGroupIdentifier = "group.quest.daimon.shared"
    public static let bundleIdentifier = "com.moreal.Daimon"
    public static let appStoreReleaseVersion = "1.1"
    public static let appStoreBuildNumber = 19
}

public enum DaimonElement: Int, CaseIterable, Codable, Sendable {
    case wood = 0
    case fire = 1
    case earth = 2
    case metal = 3
    case water = 4

    public var zh: String {
        switch self {
        case .wood: return "木"
        case .fire: return "火"
        case .earth: return "土"
        case .metal: return "金"
        case .water: return "水"
        }
    }

    public var en: String {
        switch self {
        case .wood: return "Wood"
        case .fire: return "Fire"
        case .earth: return "Earth"
        case .metal: return "Metal"
        case .water: return "Water"
        }
    }

    /// Quiet-luxury geometric sigil (zero cheap emoji).
    public var sigil: String {
        switch self {
        case .wood: return "◈"
        case .fire: return "△"
        case .earth: return "□"
        case .metal: return "○"
        case .water: return "≈"
        }
    }

    public var hexColor: String {
        switch self {
        case .wood: return "#6E9E75"
        case .fire: return "#C96A5B"
        case .earth: return "#B9935A"
        case .metal: return "#D4C5A9"
        case .water: return "#5B84B1"
        }
    }

    public var generatedChild: DaimonElement {
        DaimonElement(rawValue: (rawValue + 1) % 5)!
    }

    public var controlledTarget: DaimonElement {
        DaimonElement(rawValue: (rawValue + 2) % 5)!
    }

    public var resourceParent: DaimonElement {
        DaimonElement(rawValue: (rawValue + 4) % 5)!
    }
}

public struct DaimonProductSKU: Identifiable, Codable, Sendable, Equatable {
    public enum Kind: String, Codable, Sendable {
        case microUnlock = "micro-unlock"
        case subscription = "subscription"
    }

    public let id: String
    public let storeKitProductID: String
    public let kind: Kind
    public let priceUSD: Decimal
    public let titleEn: String
    public let titleZh: String
    public let subtitleEn: String
    public let subtitleZh: String

    public static let catalog: [DaimonProductSKU] = [
        DaimonProductSKU(
            id: "bond-deep",
            storeKitProductID: "quest.daimon.unlock.bond.deep",
            kind: .microUnlock,
            priceUSD: Decimal(string: "3.99")!,
            titleEn: "Dual Bond Deep Dossier",
            titleZh: "雙人羈絆深度破局報告",
            subtitleEn: "One-time unlock: Hidden minefields, stalemate repair & 10-year sync",
            subtitleZh: "單次解鎖：隱性暗礁雷區、冷戰破局錦囊與大運同步解析"
        ),
        DaimonProductSKU(
            id: "chat-pack",
            storeKitProductID: "quest.daimon.unlock.chat.pack",
            kind: .microUnlock,
            priceUSD: Decimal(string: "4.99")!,
            titleEn: "Daimon Deep Session Pack (30 Turns)",
            titleZh: "守護靈 30 輪深度對話暢聊包",
            subtitleEn: "One-time unlock: +30 deep East × West synthesis turns",
            subtitleZh: "單次解鎖：即刻疊加 30 輪無限制深度追問額度"
        ),
        DaimonProductSKU(
            id: "relationship-crossroads",
            storeKitProductID: "quest.daimon.unlock.relationship.crossroads",
            kind: .microUnlock,
            priceUSD: Decimal(string: "4.99")!,
            titleEn: "Stay-or-Go Crossroads Dossier",
            titleZh: "關係進退決斷專案",
            subtitleEn: "One-time unlock: Spouse-palace triggers & 3 14-day litmus tests",
            subtitleZh: "單次解鎖：夫妻宮流年引動診斷與 14 天三道試金石"
        ),
        DaimonProductSKU(
            id: "annual-pivot",
            storeKitProductID: "quest.daimon.unlock.annual.pivot",
            kind: .microUnlock,
            priceUSD: Decimal(string: "5.99")!,
            titleEn: "Annual Turning-Point Dossier",
            titleZh: "流年大運關鍵轉折專刊",
            subtitleEn: "One-time unlock: 12-month strike/conserve windows",
            subtitleZh: "單次解鎖：本年十二流月攻守窗口與換運避坑指南"
        ),
        DaimonProductSKU(
            id: "career-pivot",
            storeKitProductID: "quest.daimon.unlock.career.pivot",
            kind: .microUnlock,
            priceUSD: Decimal(string: "6.99")!,
            titleEn: "Career & Venture Timing Dossier",
            titleZh: "Offer／跳槽／創業擇時專案",
            subtitleEn: "One-time unlock: 6-month execution scorecard & negotiation leverage",
            subtitleZh: "單次解鎖：未來 6 個月推進節奏與談判籌碼分析"
        ),
        DaimonProductSKU(
            id: "naming-atelier",
            storeKitProductID: "quest.daimon.unlock.naming.atelier",
            kind: .microUnlock,
            priceUSD: Decimal(string: "8.99")!,
            titleEn: "Bilingual Naming Atelier",
            titleZh: "喜用神雙語賜名館全案",
            subtitleEn: "One-time unlock: Classical Chinese, Executive English & Period-9 Brand names",
            subtitleZh: "單次解鎖：古雅中文名、高管英文名與九運品牌定製"
        ),
        DaimonProductSKU(
            id: "sanctuary-month",
            storeKitProductID: "quest.daimon.sub.sanctuary.monthly",
            kind: .subscription,
            priceUSD: Decimal(string: "7.99")!,
            titleEn: "Daimon Sanctuary Monthly",
            titleZh: "Daimon 聖殿月卡",
            subtitleEn: "$7.99/month · Auto-renews monthly, cancel anytime in 1 tap",
            subtitleZh: "$7.99／月 · 按月自動續訂，隨時可在設定中一鍵取消"
        ),
        DaimonProductSKU(
            id: "sanctuary-year",
            storeKitProductID: "quest.daimon.sub.sanctuary.yearly",
            kind: .subscription,
            priceUSD: Decimal(string: "59.99")!,
            titleEn: "Daimon Sanctuary Annual",
            titleZh: "Daimon 聖殿年卡",
            subtitleEn: "$59.99/year ($4.99/mo) · Full 80-year scrubber, unlimited Guardian & Lock Screen widgets",
            subtitleZh: "$59.99／年（折合 $4.99/月）· 無限守護靈推演、全週期大運與鎖屏靈籤"
        ),
    ]
}
