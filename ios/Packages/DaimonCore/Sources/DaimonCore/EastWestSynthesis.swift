import Foundation

// MARK: - Stage-1 Deterministic East × West Synthesis, Daily Qi, 4-Mode Bond & Decision Dossiers

public struct JargonFreeInsightCard: Identifiable, Codable, Sendable, Equatable {
    public let id: String
    public let tagEn: String
    public let tagZh: String
    public let headlineEn: String
    public let headlineZh: String
    public let bodyEn: String
    public let bodyZh: String
    public let technicalFootnote: String
}

public struct EastWestEvidenceGraph: Codable, Sendable, Equatable {
    public let posture: String // strike | build-depth | renegotiate | conserve
    public let momentumScore: Int
    public let convergencesEn: [String]
    public let convergencesZh: [String]
    public let tensionsEn: [String]
    public let tensionsZh: [String]
    public let cards: [JargonFreeInsightCard]
    public let llmGroundedBriefing: String
}

public struct IntradayShichenSlot: Identifiable, Codable, Sendable, Equatable {
    public var id: String { branch }
    public let branch: String
    public let ganZhi: String
    public let span: String
    public let score: Int
    public let state: String // peak | steady | rest
    public let cueEn: String
    public let cueZh: String
    public let isCurrent: Bool
}

public struct DailyWidgetSnapshot: Codable, Sendable, Equatable {
    public let dateISO: String
    public let dayGanZhi: String
    public let overallScore: Int
    public let tenGodZh: String
    public let tenGodEn: String
    public let actionAnchorEn: String
    public let actionAnchorZh: String
    public let avoidAnchorEn: String
    public let avoidAnchorZh: String
    public let interpersonalEn: String
    public let interpersonalZh: String
    public let streakDays: Int
    public let shichenCurve: [IntradayShichenSlot]
    public var activeVowWhisperEn: String? = nil
    public var activeVowWhisperZh: String? = nil
    public var activeVowStrikeSpan: String? = nil
}

public enum BondRelationshipMode: String, CaseIterable, Codable, Sendable {
    case romantic
    case cofounder
    case friend
    case family

    public var labelEn: String {
        switch self {
        case .romantic: return "Romantic"
        case .cofounder: return "Co-Founder"
        case .friend: return "Best Friend"
        case .family: return "Family"
        }
    }

    public var labelZh: String {
        switch self {
        case .romantic: return "曖昧／伴侶"
        case .cofounder: return "事業合夥人"
        case .friend: return "摯友知己"
        case .family: return "家人／親子"
        }
    }
}

public struct BondSynastryReport: Codable, Sendable, Equatable {
    public let mode: BondRelationshipMode
    public let overallScore: Int
    public let decadeTimingSyncScore: Int
    public let timingSyncHeadlineEn: String
    public let timingSyncHeadlineZh: String
    public let sparkEn: String
    public let sparkZh: String
    public let minefieldEn: String
    public let minefieldZh: String
    public let stalemateRepairEn: String
    public let stalemateRepairZh: String
    public let icebreakerEn: String
    public let icebreakerZh: String
}

public struct Period9SectorReading: Identifiable, Codable, Sendable, Equatable {
    public var id: String { directionEn }
    public let directionEn: String
    public let directionZh: String
    public let trigram: String
    public let degreeCenter: Int
    public let period9StarZh: String
    public let period9StarEn: String
    public let score: Int
    public let tier: String // prime | supportive | caution
    public let guidanceEn: String
    public let guidanceZh: String
}

public enum DaimonSynthesisEngine {
    // MARK: 1. Stage-1 Deterministic Evidence Graph
    public static func buildEvidenceGraph(bazi: BaZiChart, western: WesternNatalAstrolabe) -> EastWestEvidenceGraph {
        let currentYear = Calendar(identifier: .gregorian).component(.year, from: Date())
        let activeAnnual = bazi.annualTimeline.first { $0.year == currentYear }
        let momentum = activeAnnual?.score ?? 64
        let hardSaturnOrPluto = western.liveTransits.contains {
            ($0.transitingBody == "Saturn" || $0.transitingBody == "Pluto") && ($0.aspect == "Square" || $0.aspect == "Opposition")
        }

        let posture: String
        if momentum >= 73 && !hardSaturnOrPluto {
            posture = "strike"
        } else if hardSaturnOrPluto && momentum >= 62 {
            posture = "renegotiate"
        } else if momentum >= 56 {
            posture = "build-depth"
        } else {
            posture = "conserve"
        }

        let sunSign = western.planets.first { $0.body == "Sun" }?.sign.en ?? "Aries"
        let sunSignZh = western.planets.first { $0.body == "Sun" }?.sign.zh ?? "牡羊座"
        let favEn = bazi.favorableElements.map(\.en).joined(separator: " & ")
        let favZh = bazi.favorableElements.map(\.zh).joined(separator: "、")

        let convergencesEn = [
            "\(bazi.day.stemElement.en) Day Master paired with \(sunSign) Sun anchors your core decision spine; lean into \(favEn) environments."
        ]
        let convergencesZh = [
            "東方「\(bazi.day.stem)\(bazi.day.stemElement.zh)」日主疊加西方「太陽\(sunSignZh)」，最佳破局抓手為「\(favZh)」屬性場域。"
        ]

        let tensionsEn = [
            "Daylight persona (\(bazi.daylightAuraEn)) vs. 2 AM private truth (\(bazi.midnightShadowEn))."
        ]
        let tensionsZh = [
            "白晝外顯氣場（\(bazi.daylightAuraZh)）與凌晨兩點內在暗面（\(bazi.midnightShadowZh)）存在隱性張力。"
        ]

        let cards: [JargonFreeInsightCard] = [
            JargonFreeInsightCard(
                id: "identity-prism",
                tagEn: "WHO YOU ARE · INNER ARCHITECTURE",
                tagZh: "本命底色 · 白晝與暗夜稜鏡",
                headlineEn: bazi.guardianTitleEn,
                headlineZh: bazi.guardianTitleZh,
                bodyEn: "\(bazi.daylightAuraEn) \(bazi.midnightShadowEn)",
                bodyZh: "\(bazi.daylightAuraZh)\(bazi.midnightShadowZh)",
                technicalFootnote: "Day Master \(bazi.day.ganZhi) (\(bazi.day.changShengEn)) × \(sunSign) Sun"
            ),
            JargonFreeInsightCard(
                id: "timing-window",
                tagEn: "WHEN TO MOVE · ACTIVE CYCLE",
                tagZh: "進退擇時 · 當下週期姿態",
                headlineEn: activeAnnual?.headlineEn ?? "Compound Core Leverage",
                headlineZh: activeAnnual?.headlineZh ?? "穩步深耕核心壁壘",
                bodyEn: posture == "strike"
                    ? "Your 10-year decade and annual qi align upward — pitch boldly, ship flagship work, and claim territory."
                    : "Prioritize structural precision and cashflow margin over premature expansion.",
                bodyZh: posture == "strike"
                    ? "大運與流年同向托舉——宜公開發聲、推進核心談判與關鍵拍板。"
                    : "當下宜收攏戰線、打磨高複利壁壘，切忌為面子盲目鋪攤子。",
                technicalFootnote: "Momentum \(momentum)/100 · Posture: \(posture)"
            ),
        ]

        let briefing = """
        === DAIMON DETERMINISTIC EVIDENCE GRAPH (v0.9.0) ===
        Day Master: \(bazi.day.ganZhi) (\(bazi.day.stemElement.en)), Strength: \(bazi.strength), Favorable: \(favEn)
        Hour Known: \(bazi.hourKnown) | Solar Term: \(bazi.activeSolarTermName)
        Western Core: \(sunSign) Sun, Mode: \(western.precisionMode), Live Transits: \(western.liveTransits.count)
        Strategic Posture: \(posture) (\(momentum)/100)
        """

        return EastWestEvidenceGraph(
            posture: posture,
            momentumScore: momentum,
            convergencesEn: convergencesEn,
            convergencesZh: convergencesZh,
            tensionsEn: tensionsEn,
            tensionsZh: tensionsZh,
            cards: cards,
            llmGroundedBriefing: briefing
        )
    }

    // MARK: 2. Intraday 12-Shichen Daily Qi Compass & Widget Snapshot
    public static func buildDailyQiSnapshot(for bazi: BaZiChart, date: Date = Date(), streakDays: Int = 1) -> DailyWidgetSnapshot {
        var cal = Calendar(identifier: .gregorian)
        cal.timeZone = .current
        let comps = cal.dateComponents([.year, .month, .day, .hour], from: date)
        let y = comps.year ?? 2026
        let m = comps.month ?? 12
        let d = comps.day ?? 6
        let nowHour = comps.hour ?? 9
        let currentShichen = ((nowHour + 1) % 24) / 2

        let jdn = Int(floor(AstronomicalCalendar.julianDayUTC(year: y, month: m, day: d, hour: 12) + 0.5))
        let dayIdx60 = ((jdn + 49) % 60 + 60) % 60
        let dStemIdx = dayIdx60 % 10
        let dBranchIdx = dayIdx60 % 12
        let dayGanZhi = "\(AstronomicalCalendar.stems[dStemIdx])\(AstronomicalCalendar.branches[dBranchIdx])"
        let tg = AstronomicalCalendar.tenGod(dayStemIdx: bazi.day.stemIdx, otherStemIdx: dStemIdx)

        let dStemEl = AstronomicalCalendar.stemElements[dStemIdx]
        let dBranchEl = AstronomicalCalendar.branchElements[dBranchIdx]
        var overall = 62
        if bazi.favorableElements.contains(dStemEl) { overall += 14 }
        if bazi.favorableElements.contains(dBranchEl) { overall += 12 }
        if bazi.unfavorableElements.contains(dStemEl) { overall -= 12 }
        if abs(dBranchIdx - bazi.day.branchIdx) == 6 { overall -= 10 }
        overall = max(28, min(95, overall))

        var curve: [IntradayShichenSlot] = []
        for idx in 0..<12 {
            let hStemIdx = ((dStemIdx % 5) * 2 + idx) % 10
            let sEl = AstronomicalCalendar.stemElements[hStemIdx]
            let bEl = AstronomicalCalendar.branchElements[idx]
            var s = overall
            if bazi.favorableElements.contains(sEl) { s += 9 }
            if bazi.favorableElements.contains(bEl) { s += 11 }
            if bazi.unfavorableElements.contains(bEl) { s -= 10 }
            if abs(idx - bazi.day.branchIdx) == 6 { s -= 12 }
            let clamped = max(25, min(96, s))
            let state = clamped >= 74 ? "peak" : clamped >= 54 ? "steady" : "rest"
            let span = idx == 0 ? "23:00–00:59" : String(format: "%02d:00–%02d:59", idx * 2 - 1, idx * 2)
            curve.append(IntradayShichenSlot(
                branch: AstronomicalCalendar.branches[idx],
                ganZhi: "\(AstronomicalCalendar.stems[hStemIdx])\(AstronomicalCalendar.branches[idx])",
                span: span,
                score: clamped,
                state: state,
                cueEn: state == "peak" ? "Peak clarity — pitch, negotiate, decide" : state == "steady" ? "Steady craft & execution" : "Low tide — step back and recharge",
                cueZh: state == "peak" ? "氣機高點：宜談判、拍板、推進核心事" : state == "steady" ? "平穩流暢：宜專注執行日常推進" : "能量低谷：忌硬碰硬，宜留白養神",
                isCurrent: idx == currentShichen
            ))
        }

        let dateISO = String(format: "%04d-%02d-%02d", y, m, d)
        return DailyWidgetSnapshot(
            dateISO: dateISO,
            dayGanZhi: dayGanZhi,
            overallScore: overall,
            tenGodZh: tg.zh,
            tenGodEn: tg.en,
            actionAnchorEn: "Channel \(tg.archetypeEn.lowercased()) into one decisive deliverable before dusk.",
            actionAnchorZh: "今日「\(tg.zh)」主事：鎖定一件高槓桿要事推進閉環，勝過十件瑣事消耗。",
            avoidAnchorEn: "Avoid reactive commitments during low-tide hours.",
            avoidAnchorZh: "忌在能量低谷時辰做情緒性表態或衝動承諾。",
            interpersonalEn: abs(dBranchIdx - bazi.day.branchIdx) == 6
                ? "Spouse/partner palace triggered today — name expectations plainly instead of testing."
                : "Warm collaborative bandwidth — lead with direct clarity.",
            interpersonalZh: abs(dBranchIdx - bazi.day.branchIdx) == 6
                ? "今日日支引動關係宮：把真實需求直接說透，切忌冷處理試探。"
                : "人際氣場舒展：適合主動對齊預期、推進高信任協作。",
            streakDays: streakDays,
            shichenCurve: curve
        )
    }

    // MARK: 3. 4-Mode Dual Bond & 10-Year Timing Synchronization
    public static func analyzeBond(chartA: BaZiChart, chartB: BaZiChart, mode: BondRelationshipMode) -> BondSynastryReport {
        var score = 62
        // Mutual favorable element complementarity
        for favA in chartA.favorableElements where (chartB.elementPercentages[favA] ?? 0) >= 24 {
            score += 9
        }
        for favB in chartB.favorableElements where (chartA.elementPercentages[favB] ?? 0) >= 24 {
            score += 9
        }
        let dayBranchClash = abs(chartA.day.branchIdx - chartB.day.branchIdx) == 6
        let dayBranchCombo = (chartA.day.branchIdx + chartB.day.branchIdx) % 12 == 1
        if dayBranchCombo { score += 10 }
        if dayBranchClash { score -= (mode == .romantic ? 8 : 4) }
        let overall = max(35, min(96, score))

        // Decade Timing Sync
        let decA = chartA.decades.first(where: \.isCurrent)
        let decB = chartB.decades.first(where: \.isCurrent)
        let syncScore: Int = {
            guard let a = decA, let b = decB else { return 70 }
            let diff = abs(a.score - b.score)
            return max(38, min(95, 88 - diff))
        }()

        let syncEn = syncScore >= 75
            ? "In-Step Chapters (\(syncScore)%): Your 10-year macro arcs are moving at compatible speeds."
            : "Asymmetric Seasons (\(syncScore)%): One is sprinting while the other consolidates — honor pacing differences."
        let syncZh = syncScore >= 75
            ? "大運同頻共振（\(syncScore)%）：兩人當下十年大運節奏高度同步，易對齊長期目標。"
            : "大運節奏錯位（\(syncScore)%）：一人處於衝刺擴張、一人處於沉潛蓄力，需主動包容時差。"

        return BondSynastryReport(
            mode: mode,
            overallScore: overall,
            decadeTimingSyncScore: syncScore,
            timingSyncHeadlineEn: syncEn,
            timingSyncHeadlineZh: syncZh,
            sparkEn: "\(chartA.day.stemElement.en) meets \(chartB.day.stemElement.en) — instant recognition of each other's unspoken standard.",
            sparkZh: "「\(chartA.day.stem)\(chartA.day.stemElement.zh)」遇上「\(chartB.day.stem)\(chartB.day.stemElement.zh)」——你們能在第一秒看懂彼此骨子裡的驕傲與節奏。",
            minefieldEn: dayBranchClash
                ? "Day-Branch polarity (\(chartA.day.branch)–\(chartB.day.branch)): intense magnetism that flips into sharp defensiveness under fatigue."
                : "Silent scorekeeping when bandwidth drops — assuming the other person should read your mind.",
            minefieldZh: dayBranchClash
                ? "夫妻／核心宮「\(chartA.day.branch)\(chartB.day.branch)相沖」：吸引力極強，但疲憊時容易話趕話硬碰硬。"
                : "高壓期容易各自閉門消化，把「不想添亂的沉默」誤讀為冷漠疏遠。",
            stalemateRepairEn: "Pause heated debate for 20 minutes, then state one concrete need withoutlitigating past history.",
            stalemateRepairZh: "僵局破冰鐵律：先物理降溫 20 分鐘，只談「當下這一件事需要什麼支持」，絕不翻舊帳。",
            icebreakerEn: "Which season of your life do you feel you are entering right now — building, sprinting, or shedding old skin?",
            icebreakerZh: "「你覺得自己接下來兩年，更處於『向外開疆』還是『向內換血』的階段？」"
        )
    }

    // MARK: 4. Period-9 Live Sensor Spatial Compass
    public static func evaluatePeriod9Compass(favorable: [DaimonElement], headingDegrees: Double) -> (facing: Period9SectorReading, allSectors: [Period9SectorReading]) {
        let base: [(en: String, zh: String, tri: String, deg: Int, el: DaimonElement, starZh: String, starEn: String, p9Bonus: Int)] = [
            ("North",     "正北", "坎", 0,   .water, "五黃煞位（宜靜）", "5-Yellow (Keep Quiet)", -12),
            ("Northeast", "東北", "艮", 45,  .earth, "三碧爭執位",     "3-Jade (Debate)",      -4),
            ("East",      "正東", "震", 90,  .wood,  "七赤退氣位",     "7-Red (Fading)",       -3),
            ("Southeast", "東南", "巽", 135, .wood,  "八白佐輔財位",   "8-White Wealth",       +10),
            ("South",     "正南", "離", 180, .fire,  "九紫當旺大吉位", "9-Purple Prime Era",   +18),
            ("Southwest", "西南", "坤", 225, .earth, "六白武曲權貴位", "6-White Authority",    +9),
            ("West",      "正西", "兑", 270, .metal, "二黑病符（宜避）", "2-Black Drain",        -10),
            ("Northwest", "西北", "乾", 315, .metal, "一白貪狼貴人位", "1-White Noble",        +13),
        ]

        let sectors: [Period9SectorReading] = base.map { s in
            var sc = 60 + s.p9Bonus
            if favorable.contains(s.el) { sc += 16 }
            let clamped = max(25, min(96, sc))
            let tier = clamped >= 76 ? "prime" : clamped >= 56 ? "supportive" : "caution"
            return Period9SectorReading(
                directionEn: s.en,
                directionZh: s.zh,
                trigram: s.tri,
                degreeCenter: s.deg,
                period9StarZh: s.starZh,
                period9StarEn: s.starEn,
                score: clamped,
                tier: tier,
                guidanceEn: tier == "prime" ? "Prime facing for deep work, pitches & key decisions." : tier == "supportive" ? "Balanced sector for steady study & recovery." : "Keep uncluttered and low-noise; avoid prolonged desk facing.",
                guidanceZh: tier == "prime" ? "上佳吉方：極宜設為主書桌朝向、談判主位與核心決策區。" : tier == "supportive" ? "平穩輔位：適合靜心閱讀與日常休憩。" : "宜靜不宜動：保持整潔留白，避開長期久坐正對。"
            )
        }

        let norm = AstronomicalCalendar.normDeg(headingDegrees)
        let idx = Int(((norm + 22.5) / 45.0).rounded(.down)) % 8
        return (sectors[idx], sectors)
    }
}
