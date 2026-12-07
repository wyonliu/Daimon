import Foundation

// MARK: - Native Swift 6 Past-Life Blind Verification, Editorial Uncut Whispers, Momentary MeiHua Oracle & Soul Roster Weather

public struct BlindPastYearHit: Identifiable, Codable, Sendable, Equatable {
    public var id: Int { year }
    public let year: Int
    public let age: Int
    public let ganZhi: String
    public let triggerEn: String
    public let triggerZh: String
    public let coldReadEn: String
    public let coldReadZh: String
    public let uncutTruthEn: String
    public let uncutTruthZh: String
}

public struct MomentaryHexagramCast: Codable, Sendable, Equatable {
    public enum Verdict: String, Codable, Sendable {
        case moveNow = "MOVE_NOW"
        case holdForWindow = "HOLD_FOR_WINDOW"
        case reframeTerms = "REFRAME_TERMS"
    }

    public let momentHourGanZhi: String
    public let hexagramSymbol: String
    public let hexagramTitleEn: String
    public let hexagramTitleZh: String
    public let movingLine: Int
    public let verdict: Verdict
    public let verdictTitleEn: String
    public let verdictTitleZh: String
    public let sanctuaryGuidanceEn: String
    public let sanctuaryGuidanceZh: String
    public let uncutGuidanceEn: String
    public let uncutGuidanceZh: String
    public let nextGoldenWindowSpan: String
    public let nextGoldenWindowGanZhi: String
    public let hoursUntilGoldenWindow: Int
}

public struct SoulRosterDailyWeather: Identifiable, Codable, Sendable, Equatable {
    public let id: String
    public let name: String
    public let mode: BondRelationshipMode
    public let todayTemperature: Int
    public let badgeEn: String
    public let badgeZh: String
    public let scriptEn: String
    public let scriptZh: String
}

public enum DaimonAddictionEngines {
    private static let hexSymbols = [
        "䷀", "䷁", "䷂", "䷃", "䷄", "䷅", "䷆", "䷇",
        "䷈", "䷉", "䷊", "䷋", "䷌", "䷍", "䷎", "䷏",
        "䷐", "䷑", "䷒", "䷓", "䷔", "䷕", "䷖", "䷗",
        "䷘", "䷙", "䷚", "䷛", "䷜", "䷝", "䷞", "䷟",
        "䷠", "䷡", "䷢", "䷣", "䷤", "䷥", "䷦", "䷧",
        "䷨", "䷩", "䷪", "䷫", "䷬", "䷭", "䷮", "䷯",
        "䷰", "䷱", "䷲", "䷳", "䷴", "䷵", "䷶", "䷷",
        "䷸", "䷹", "䷺", "䷻", "䷼", "䷽", "䷾", "䷿",
    ]

    private static let trigramNamesZh = ["乾天", "兌澤", "離火", "震雷", "巽風", "坎水", "艮山", "坤地"]
    private static let trigramNamesEn = ["Heaven", "Lake", "Flame", "Thunder", "Wind", "Water", "Mountain", "Earth"]

    /// 1. 3-Card Past-Life Blind Verification ("時光盲測三連擊")
    public static func generatePastBlindHits(for chart: BaZiChart, birthYear: Int, currentYear: Int = 2026) -> [BlindPastYearHit] {
        let startY = max(birthYear + 14, currentYear - 13)
        var candidates: [(amp: Int, hit: BlindPastYearHit)] = []

        for y in startY..<(currentYear) {
            let age = y - birthYear
            guard age >= 12 else { continue }
            let idx60 = ((y - 4) % 60 + 60) % 60
            let sIdx = idx60 % 10
            let bIdx = idx60 % 12
            let gz = "\(AstronomicalCalendar.stems[sIdx])\(AstronomicalCalendar.branches[bIdx])"
            let tg = AstronomicalCalendar.tenGod(dayStemIdx: chart.day.stemIdx, otherStemIdx: sIdx)

            let clashesDay = abs(bIdx - chart.day.branchIdx) == 6
            let clashesMonth = abs(bIdx - chart.month.branchIdx) == 6
            let isFav = chart.favorableElements.contains(AstronomicalCalendar.stemElements[sIdx])
                && chart.favorableElements.contains(AstronomicalCalendar.branchElements[bIdx])

            if clashesDay {
                candidates.append((98, BlindPastYearHit(
                    year: y, age: age, ganZhi: gz,
                    triggerEn: "Relational Core Clash (\(AstronomicalCalendar.branches[bIdx])×\(chart.day.branch))",
                    triggerZh: "夫妻宮正面逢沖（\(AstronomicalCalendar.branches[bIdx])沖\(chart.day.branch)）",
                    coldReadEn: "In \(y) (age \(age)), your Day Branch anchor took a direct hit — triggering an unmistakable relational rupture, relocation, or structural reset.",
                    coldReadZh: "\(y)年（\(age)歲）：日支核心宮被正面沖開——極大概率經歷了一次親密關係重洗、搬遷，或推翻舊有安全區。",
                    uncutTruthEn: "Uncut truth: Your psyche had already outgrown that arrangement months before it broke.",
                    uncutTruthZh: "真話切面：表面看是外部變故，實則是你潛意識早就受夠了舊模式的窒息感。"
                )))
            } else if clashesMonth || tg.zh == "傷官" || tg.zh == "七殺" {
                candidates.append((clashesMonth ? 94 : 84, BlindPastYearHit(
                    year: y, age: age, ganZhi: gz,
                    triggerEn: "\(tg.archetypeEn) Crucible",
                    triggerZh: clashesMonth ? "月令提綱逢沖" : "\(tg.zh)破局高壓年",
                    coldReadEn: "In \(y) (age \(age)), tolerance for stale authority dropped to zero — forcing either a sharp career lane shift or carrying heavy new mandate.",
                    coldReadZh: "\(y)年（\(age)歲）：對舊體制或低效權威容忍度歸零，被迫在極短時間內換賽道或扛起硬仗。",
                    uncutTruthEn: "Uncut truth: That was the year you stopped waiting for permission to back your own spine.",
                    uncutTruthZh: "真話切面：那一年你終於戒掉了「等別人給你發許可證」的幻想。"
                )))
            } else if isFav {
                candidates.append((89, BlindPastYearHit(
                    year: y, age: age, ganZhi: gz,
                    triggerEn: "Dual Favorable Tailwind",
                    triggerZh: "喜用雙透主升年",
                    coldReadEn: "In \(y) (age \(age)), tailwinds converged — opening an unexpected door, ally, or windfall that raised your ceiling.",
                    coldReadZh: "\(y)年（\(age)歲）：喜用神雙透托舉——新機會、跨界貴人或資源突破讓你第一次看清自己的上限。",
                    uncutTruthEn: "Uncut truth: That surge proved what happens when you stop over-hedging.",
                    uncutTruthZh: "真話切面：那次順風證明了當你不再留四條退路時，爆發力有多驚人。"
                )))
            }
        }

        let top3 = candidates.sorted { $0.amp > $1.amp }.prefix(3).map(\.hit).sorted { $0.year < $1.year }
        return top3
    }

    /// 2. Uncut Mirror Shadow Sabotage Callout ("真話手術刀")
    public static func uncutShadowCallout(for chart: BaZiChart) -> (en: String, zh: String) {
        switch chart.day.stemIdx {
        case 0: return ("You call it responsibility, when half the time you just refuse to let anyone see you need support.", "你總把那叫做「扛責任」，其實有一半時候只是死要面子不肯示弱。")
        case 1: return ("You say 'it’s fine' three times to keep peace, then quietly sentence the person to exile in your head.", "你為了體面連說三次「沒關係」，轉頭卻在心裡悄悄給對方判了死刑。")
        case 2: return ("You warm every room to outrun the fear that nobody will check on the fire once you go quiet.", "你習慣性照亮全場，有時只是害怕一旦安靜下來沒人真正接得住你的疲憊。")
        case 3: return ("You run ten simulations of betrayal before they finish speaking — calling defense 'intuition.'", "別人一句話沒說完你已推演完十種被辜負的結局——別把過度防禦全當成直覺。")
        case 4: return ("You confuse endurance with strategy, holding onto outgrown structures six months too long.", "你最容易把「死扛」當成「定力」，早就該換道的局非要多撐半年。")
        case 5: return ("You fix everyone else’s chaos so you have a polite excuse to delay your scariest ambition.", "你忙著替所有人兜底，有時只是給推遲自己真正的野心找一個體面藉口。")
        case 6: return ("You sever ties first and call it efficiency, because admitting something mattered feels riskier.", "你喜歡搶先揮刀斷捨離，因為承認自己真的在乎比止損更讓你覺得危險。")
        case 7: return ("You use impossible standards as a velvet rope — rejecting the world first so nothing can reject you.", "你用近乎潔癖的挑剔築起圍欄——搶先嫌棄世界不夠好，就沒人能拒絕你。")
        case 8: return ("You keep four escape hatches open everywhere, forgetting depth requires locking three doors.", "你在每段關係與事業裡都留四條退路，卻忘了複利只發生在關掉退路之後。")
        default: return ("You read everyone’s hidden cards, then retreat into mist instead of asking plainly for what you want.", "你一眼看穿所有人的底牌，卻習慣退回霧裡冷眼旁觀，唯獨不肯直說想要什麼。")
        }
    }

    /// 3. Momentary Spacetime Four-Pillar + MeiHua 64-Hexagram Cast ("此刻問事起課")
    public static func castMomentaryOracle(chart: BaZiChart, question: String, at date: Date = Date()) -> MomentaryHexagramCast {
        var cal = Calendar(identifier: .gregorian)
        cal.timeZone = .current
        let c = cal.dateComponents([.year, .month, .day, .hour], from: date)
        let y = c.year ?? 2026
        let m = c.month ?? 12
        let d = c.day ?? 6
        let h = c.hour ?? 22

        let jdn = Int(floor(AstronomicalCalendar.julianDayUTC(year: y, month: m, day: d, hour: 12) + 0.5))
        let dayIdx60 = ((jdn + 49) % 60 + 60) % 60
        let dStemIdx = dayIdx60 % 10
        let hBranchIdx = ((h + 1) % 24) / 2
        let hStemIdx = ((dStemIdx % 5) * 2 + hBranchIdx) % 10
        let hourGZ = "\(AstronomicalCalendar.stems[hStemIdx])\(AstronomicalCalendar.branches[hBranchIdx])"

        let salt = question.unicodeScalars.reduce(0) { ($0 + Int($1.value)) % 97 }
        let upper = (y + m + d + salt) % 8
        let lower = (y + m + d + hBranchIdx + salt) % 8
        let movingLine = ((y + m + d + hBranchIdx + salt) % 6) + 1
        let hexIdx = (upper * 8 + lower) % 64

        let hStemEl = AstronomicalCalendar.stemElements[hStemIdx]
        let hBranchEl = AstronomicalCalendar.branchElements[hBranchIdx]
        let clashesSpouse = abs(hBranchIdx - chart.day.branchIdx) == 6

        var score = 58
        if chart.favorableElements.contains(hStemEl) { score += 16 }
        if chart.favorableElements.contains(hBranchEl) { score += 18 }
        if chart.unfavorableElements.contains(hBranchEl) { score -= 15 }
        if clashesSpouse { score -= 14 }

        let verdict: MomentaryHexagramCast.Verdict = score >= 72 ? .moveNow : (score <= 46 || clashesSpouse) ? .holdForWindow : .reframeTerms

        // Find next 24h Golden Shichen
        let spans = ["23:00–00:59", "01:00–02:59", "03:00–04:59", "05:00–06:59", "07:00–08:59", "09:00–10:59", "11:00–12:59", "13:00–14:59", "15:00–16:59", "17:00–18:59", "19:00–20:59", "21:00–22:59"]
        var bestStep = 1
        var bestSc = -999
        var bestGZ = "甲巳"
        for step in 1...11 {
            let cb = (hBranchIdx + step) % 12
            let roll = (hBranchIdx + step >= 12) ? 1 : 0
            let cs = (((dStemIdx + roll) % 5) * 2 + cb) % 10
            let waking = (cb >= 3 && cb <= 10) ? 12 : -8
            let sc = (chart.favorableElements.contains(AstronomicalCalendar.branchElements[cb]) ? 20 : 0)
                + (chart.favorableElements.contains(AstronomicalCalendar.stemElements[cs]) ? 15 : 0)
                + waking
                - (abs(cb - chart.day.branchIdx) == 6 ? 18 : 0)
            if sc > bestSc {
                bestSc = sc
                bestStep = step
                bestGZ = "\(AstronomicalCalendar.stems[cs])\(AstronomicalCalendar.branches[cb])"
            }
        }
        let bestBranch = (hBranchIdx + bestStep) % 12

        let titleEn: String
        let titleZh: String
        let sancEn: String
        let sancZh: String
        let uncutEn: String
        let uncutZh: String

        switch verdict {
        case .moveNow:
            titleEn = "MOVE NOW · Current Qi Backs Your Hand"
            titleZh = "宜立即出手 · 當下時辰正托舉你"
            sancEn = "Active \(hourGZ) qi aligns with your core. Send the crisp 3-line move now while momentum favors you."
            sancZh = "此刻 \(hourGZ) 時與本命喜用同頻，不必反覆修飾措辭，直接把球發過去。"
            uncutEn = "Stop rehearsing five versions out of fear. Act in three declarative sentences right now."
            uncutZh = "真話裁決：別拿「再準備一下」掩飾怕被拒絕。此刻就是勝率高點，直接給結論，別寫小作文。"
        case .holdForWindow:
            titleEn = "HOLD YOUR FIRE · Wait for the Shift"
            titleZh = "宜按兵不動 · 此刻出手易落入下風"
            sancEn = "Current \(hourGZ) qi agitates your core. Hold until \(spans[bestBranch]) (\(bestGZ))."
            sancZh = "此刻 \(hourGZ) 時氣機逆耗，發出去的話易被誤讀為急躁索取。等 \(spans[bestBranch])（\(bestGZ)時）再出手。"
            uncutEn = "You want to act right now to soothe your own anxiety, not because the board favors you. Lock your phone until \(spans[bestBranch])."
            uncutZh = "真話裁決：你現在想開口只是受不了懸而未決的焦慮。誰在逆風時辰先破功誰就輸掉定價權——鎖屏等到 \(spans[bestBranch])。"
        case .reframeTerms:
            titleEn = "REDIRECT · Probe Before Committing"
            titleZh = "宜換招試探 · 摸清底牌再亮劍"
            sancEn = "Balanced tension in \(hourGZ). Float one diagnostic question now and close at \(spans[bestBranch])."
            sancZh = "此刻 \(hourGZ) 時半開半合，宜拋出一個開放式問題探清底牌，把正式拍板留到 \(spans[bestBranch])。"
            uncutEn = "An ultimatum right now is a trap. Drop one calm probe and watch what they actually do."
            uncutZh = "真話裁決：別把非黑即白的逼問當成勇敢。先丟一顆石子聽回聲，看對方拿什麼實際行動接招。"
        }

        return MomentaryHexagramCast(
            momentHourGanZhi: hourGZ,
            hexagramSymbol: hexSymbols[hexIdx],
            hexagramTitleEn: "\(trigramNamesEn[upper]) over \(trigramNamesEn[lower])",
            hexagramTitleZh: "\(trigramNamesZh[upper])上\(trigramNamesZh[lower])下",
            movingLine: movingLine,
            verdict: verdict,
            verdictTitleEn: titleEn,
            verdictTitleZh: titleZh,
            sanctuaryGuidanceEn: sancEn,
            sanctuaryGuidanceZh: sancZh,
            uncutGuidanceEn: uncutEn,
            uncutGuidanceZh: uncutZh,
            nextGoldenWindowSpan: spans[bestBranch],
            nextGoldenWindowGanZhi: bestGZ,
            hoursUntilGoldenWindow: bestStep * 2
        )
    }
}
