import Foundation

public enum VowDomain: String, CaseIterable, Codable, Sendable, Identifiable {
    case career
    case bond
    case wealth
    case home
    case vitality

    public var id: String { rawValue }

    public var labelZh: String {
        switch self {
        case .career: return "事業破局"
        case .bond: return "靈魂羈絆"
        case .wealth: return "財富豐盛"
        case .home: return "理想居所"
        case .vitality: return "身心修復"
        }
    }

    public var labelEn: String {
        switch self {
        case .career: return "Career & Venture"
        case .bond: return "Bond & Love"
        case .wealth: return "Wealth & Flow"
        case .home: return "Sanctuary & Home"
        case .vitality: return "Vitality & Calm"
        }
    }

    public var sigil: String {
        switch self {
        case .career: return "◈"
        case .bond: return "○"
        case .wealth: return "△"
        case .home: return "□"
        case .vitality: return "≈"
        }
    }
}

public struct VowStrikeWindow: Identifiable, Codable, Sendable, Equatable {
    public var id: String { "\(dateISO)-\(shichenSpan)" }
    public let dateISO: String
    public let ganZhi: String
    public let shichenBranch: String
    public let shichenSpan: String
    public let score: Int
    public let reasonZh: String
    public let reasonEn: String

    public init(
        dateISO: String, ganZhi: String, shichenBranch: String,
        shichenSpan: String, score: Int, reasonZh: String, reasonEn: String
    ) {
        self.dateISO = dateISO
        self.ganZhi = ganZhi
        self.shichenBranch = shichenBranch
        self.shichenSpan = shichenSpan
        self.score = score
        self.reasonZh = reasonZh
        self.reasonEn = reasonEn
    }
}

public struct VowTalismanPlan: Codable, Sendable, Equatable {
    public let favorableElement: DaimonElement
    public let soundscapeTitleZh: String
    public let soundscapeTitleEn: String
    public let baseFrequencyHz: Double
    public let todayPhase: String // "strike" | "gestation"
    public let todayAlignmentScore: Int
    public let nextStrikeWindows: [VowStrikeWindow]
    public let cautionWindow: VowStrikeWindow
    public let futureNarrativeZh: String
    public let futureNarrativeEn: String
    public let threeAffirmationsZh: [String]
    public let threeAffirmationsEn: [String]
    public let microActionZh: String
    public let microActionEn: String

    public init(
        favorableElement: DaimonElement,
        soundscapeTitleZh: String,
        soundscapeTitleEn: String,
        baseFrequencyHz: Double,
        todayPhase: String,
        todayAlignmentScore: Int,
        nextStrikeWindows: [VowStrikeWindow],
        cautionWindow: VowStrikeWindow,
        futureNarrativeZh: String,
        futureNarrativeEn: String,
        threeAffirmationsZh: [String],
        threeAffirmationsEn: [String],
        microActionZh: String,
        microActionEn: String
    ) {
        self.favorableElement = favorableElement
        self.soundscapeTitleZh = soundscapeTitleZh
        self.soundscapeTitleEn = soundscapeTitleEn
        self.baseFrequencyHz = baseFrequencyHz
        self.todayPhase = todayPhase
        self.todayAlignmentScore = todayAlignmentScore
        self.nextStrikeWindows = nextStrikeWindows
        self.cautionWindow = cautionWindow
        self.futureNarrativeZh = futureNarrativeZh
        self.futureNarrativeEn = futureNarrativeEn
        self.threeAffirmationsZh = threeAffirmationsZh
        self.threeAffirmationsEn = threeAffirmationsEn
        self.microActionZh = microActionZh
        self.microActionEn = microActionEn
    }
}

public struct VowRecord: Identifiable, Codable, Sendable, Equatable {
    public let id: String
    public let createdAtISO: String
    public let createdGanZhi: String
    public let domain: VowDomain
    public let desire: String
    public let sensoryScene: String
    public let shadowBlock: String
    public var plan: VowTalismanPlan
    public var fulfilledAtISO: String?
    public var fulfilledGanZhi: String?
    public var hasOwnVoiceImprint: Bool

    public init(
        id: String = UUID().uuidString,
        createdAtISO: String,
        createdGanZhi: String,
        domain: VowDomain,
        desire: String,
        sensoryScene: String,
        shadowBlock: String,
        plan: VowTalismanPlan,
        fulfilledAtISO: String? = nil,
        fulfilledGanZhi: String? = nil,
        hasOwnVoiceImprint: Bool = false
    ) {
        self.id = id
        self.createdAtISO = createdAtISO
        self.createdGanZhi = createdGanZhi
        self.domain = domain
        self.desire = desire
        self.sensoryScene = sensoryScene
        self.shadowBlock = shadowBlock
        self.plan = plan
        self.fulfilledAtISO = fulfilledAtISO
        self.fulfilledGanZhi = fulfilledGanZhi
        self.hasOwnVoiceImprint = hasOwnVoiceImprint
    }
}

public enum VowTimingEngine {
    public static func soundscapeMeta(for element: DaimonElement) -> (zh: String, en: String, hz: Double) {
        switch element {
        case .wood: return ("木音 · 晨林松風 (432 Hz)", "Wood · Pine Wind & Harmonic Chime (432 Hz)", 432.0)
        case .fire: return ("火音 · 子夜爐火 (396 Hz)", "Fire · Midnight Hearth & Amber Drone (396 Hz)", 396.0)
        case .earth: return ("土音 · 陶缽微雨 (256 Hz)", "Earth · Terracotta Bowl & Soft Rain (256 Hz)", 256.0)
        case .metal: return ("金音 · 空谷清磬 (528 Hz)", "Metal · Alpine Singing Bell (528 Hz)", 528.0)
        case .water: return ("水音 · 深海潮汐 (0.08 Hz 迷走呼吸)", "Water · Deep Tidal Vagal Swell (6 Breaths/Min)", 288.0)
        }
    }

    public static func buildTalisman(
        chart: BaZiChart,
        domain: VowDomain,
        desire: String,
        sensoryScene: String,
        shadowBlock: String,
        referenceDate: Date = Date()
    ) -> VowTalismanPlan {
        let fav = chart.favorableElements.first ?? chart.day.stemElement.generatedChild
        let sound = soundscapeMeta(for: fav)
        let cal = Calendar(identifier: .gregorian)

        var candidates: [VowStrikeWindow] = []
        var lowestWindow: VowStrikeWindow?
        var todayScore = 72

        for offset in 0..<30 {
            guard let dayDate = cal.date(byAdding: .day, value: offset, to: referenceDate) else { continue }
            let snap = DaimonSynthesisEngine.buildDailyQiSnapshot(for: chart, date: dayDate, streakDays: 1)
            let domainBonus = domainScoreBonus(domain: domain, tenGodEn: snap.tenGodEn, dayGanZhi: snap.dayGanZhi, fav: fav)
            let adjustedDayScore = min(98, max(35, snap.overallScore + domainBonus))
            if offset == 0 {
                todayScore = adjustedDayScore
            }

            let bestSlot = snap.shichenCurve.max(by: { $0.score < $1.score }) ?? snap.shichenCurve[5]
            let worstSlot = snap.shichenCurve.min(by: { $0.score < $1.score }) ?? snap.shichenCurve[0]

            if offset >= 1 {
                let win = VowStrikeWindow(
                    dateISO: snap.dateISO,
                    ganZhi: snap.dayGanZhi,
                    shichenBranch: bestSlot.branch,
                    shichenSpan: bestSlot.span,
                    score: min(99, max(adjustedDayScore, bestSlot.score + domainBonus)),
                    reasonZh: "\(snap.dayGanZhi)日（\(snap.tenGodZh)引動\(fav.zh)氣）· \(bestSlot.branch)時（\(bestSlot.span)）最利為「\(domain.labelZh)」落子推進。",
                    reasonEn: "\(snap.dayGanZhi) (\(snap.tenGodEn) activating \(fav.en)) · \(bestSlot.span) is your highest-leverage 2-hour strike window for \(domain.labelEn)."
                )
                candidates.append(win)

                let lowCandidate = VowStrikeWindow(
                    dateISO: snap.dateISO,
                    ganZhi: snap.dayGanZhi,
                    shichenBranch: worstSlot.branch,
                    shichenSpan: worstSlot.span,
                    score: min(adjustedDayScore, worstSlot.score),
                    reasonZh: "\(snap.dayGanZhi)日氣機偏耗，宜收斂鋒芒、聽音養神，忌在焦慮中強推結果。",
                    reasonEn: "\(snap.dayGanZhi) carries friction; protect your nervous system and let gestation work quietly rather than forcing outcomes."
                )
                if lowestWindow == nil || lowCandidate.score < lowestWindow!.score {
                    lowestWindow = lowCandidate
                }
            }
        }

        let topThree = Array(candidates.sorted { $0.score > $1.score }.prefix(3))
        let primaryWin = topThree.first ?? VowStrikeWindow(
            dateISO: "2026-12-12", ganZhi: "甲子", shichenBranch: "巳",
            shichenSpan: "09:00-11:00", score: 88,
            reasonZh: "喜用神得令之兩小時破局窗口。",
            reasonEn: "Prime 2-hour favorable-element strike window."
        )
        let caution = lowestWindow ?? primaryWin
        let isStrikeToday = todayScore >= 76

        let cleanDesire = desire.trimmingCharacters(in: .whitespacesAndNewlines)
        let cleanScene = sensoryScene.trimmingCharacters(in: .whitespacesAndNewlines)
        let cleanShadow = shadowBlock.trimmingCharacters(in: .whitespacesAndNewlines)

        let sceneZh = cleanScene.isEmpty ? "晨光落在桌角，心裡那塊懸了很久的石頭終於穩穩落地" : cleanScene
        let sceneEn = cleanScene.isEmpty ? "morning light rests quietly across your desk, and the weight you carried finally exhales" : cleanScene
        let shadowZh = cleanShadow.isEmpty ? "凌晨兩點反覆自我懷疑的暗流" : cleanShadow
        let shadowEn = cleanShadow.isEmpty ? "that 2 AM undercurrent of second-guessing" : cleanShadow

        let narrativeZh = """
站在 \(primaryWin.dateISO)（\(primaryWin.ganZhi)日）之後回望此刻，你會發現「\(cleanDesire)」並不是靠透支焦慮硬搶來的。那天，\(sceneZh)。曾經讓你擔心的「\(shadowZh)」，沒有變成阻斷你的高牆，反而成了你提前修補邊界的路標。你的本命喜\(fav.zh)，在涵養日裡你允許自己安靜蓄水，在破局吉時裡你只做最乾淨的一擊——當內在節律與真太陽時同頻，原本看似遙遠的局面，就這樣自然地落進了現實。
"""

        let narrativeEn = """
Looking back from beyond \(primaryWin.dateISO) (\(primaryWin.ganZhi) Day), you realize "\(cleanDesire)" never required frantic force. In that lived moment—\(sceneEn)—what once haunted you at 2 AM ("\(shadowEn)") no longer holds authority over your nervous system; it simply showed you where to fortify your boundary first. Grounded in your natal \(fav.en) cadence, you rested when the tide drew back and moved cleanly during your two-hour strike window until reality caught up with your quiet certainty.
"""

        let affirmationsZh: [String] = isStrikeToday ? [
            "今日天時站在我這一側，我以\(fav.zh)的篤定為「\(domain.labelZh)」落下一子。",
            "我看見那道「\(shadowZh)」的舊影，但它不再替我做決定。",
            "不疾不徐，\(sceneZh)正在向我的時間線收斂。"
        ] : [
            "今日是涵養蓄力之日，安頓好呼吸與睡眠本身就是在推進心願。",
            "我接納「\(shadowZh)」的存在，允許局面在水面下安靜生根。",
            "不必在逆風時自證，待 \(primaryWin.ganZhi) 吉時一到，我自會精準出手。"
        ]

        let affirmationsEn: [String] = isStrikeToday ? [
            "Timing aligns with my natal \(fav.en) today; I place one clean stone toward my \(domain.labelEn) vow.",
            "I acknowledge the shadow of \"\(shadowEn)\" without letting it steer the wheel.",
            "Without panic or performance, the reality where \(sceneEn) is converging on my timeline."
        ] : [
            "Today is for gestation; calming my nervous system is real forward motion.",
            "I hold space for \"\(shadowEn)\" while allowing the roots to deepen out of sight.",
            "I owe nothing to urgency; when \(primaryWin.ganZhi) (\(primaryWin.shichenSpan)) arrives, my move will be unmistakable."
        ]

        let microZh = "在 \(primaryWin.dateISO)（\(primaryWin.ganZhi)日）\(primaryWin.shichenSpan) 前，先用 5 分鐘把應對「\(shadowZh)」的最小下一步寫成一句可執行的話，屆時準點出手。"
        let microEn = "Before \(primaryWin.dateISO) (\(primaryWin.ganZhi)) at \(primaryWin.shichenSpan), spend 5 quiet minutes drafting one concrete counter-move for \"\(shadowEn)\", then execute inside that 2-hour window."

        return VowTalismanPlan(
            favorableElement: fav,
            soundscapeTitleZh: sound.zh,
            soundscapeTitleEn: sound.en,
            baseFrequencyHz: sound.hz,
            todayPhase: isStrikeToday ? "strike" : "gestation",
            todayAlignmentScore: todayScore,
            nextStrikeWindows: topThree,
            cautionWindow: caution,
            futureNarrativeZh: narrativeZh,
            futureNarrativeEn: narrativeEn,
            threeAffirmationsZh: affirmationsZh,
            threeAffirmationsEn: affirmationsEn,
            microActionZh: microZh,
            microActionEn: microEn
        )
    }

    private static func domainScoreBonus(domain: VowDomain, tenGodEn: String, dayGanZhi: String, fav: DaimonElement) -> Int {
        var bonus = 0
        if let stemChar = dayGanZhi.first.map(String.init),
           let idx = AstronomicalCalendar.stems.firstIndex(of: stemChar),
           AstronomicalCalendar.stemElements[idx] == fav {
            bonus += 8
        }
        let tg = tenGodEn.lowercased()
        switch domain {
        case .career:
            if tg.contains("officer") || tg.contains("power") || tg.contains("output") || tg.contains("eating") { bonus += 6 }
        case .bond:
            if tg.contains("wealth") || tg.contains("officer") || tg.contains("companion") { bonus += 6 }
        case .wealth:
            if tg.contains("wealth") || tg.contains("eating") || tg.contains("hurting") { bonus += 7 }
        case .home:
            if tg.contains("resource") || tg.contains("seal") || tg.contains("wealth") { bonus += 6 }
        case .vitality:
            if tg.contains("resource") || tg.contains("seal") || tg.contains("friend") { bonus += 6 }
        }
        return bonus
    }
}
