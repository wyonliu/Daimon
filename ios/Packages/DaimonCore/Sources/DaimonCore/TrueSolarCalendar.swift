import Foundation

// MARK: - Global Birthplace City Catalog

public struct BirthCity: Identifiable, Codable, Sendable, Equatable {
    public let id: String
    public let nameZh: String
    public let nameEn: String
    public let country: String
    public let latitude: Double
    public let longitude: Double
    public let standardMeridian: Double
    public let timeZoneID: String

    public init(
        id: String, nameZh: String, nameEn: String, country: String,
        latitude: Double, longitude: Double, standardMeridian: Double, timeZoneID: String
    ) {
        self.id = id
        self.nameZh = nameZh
        self.nameEn = nameEn
        self.country = country
        self.latitude = latitude
        self.longitude = longitude
        self.standardMeridian = standardMeridian
        self.timeZoneID = timeZoneID
    }

    public static let catalog: [BirthCity] = [
        BirthCity(id: "new_york", nameZh: "紐約", nameEn: "New York", country: "US", latitude: 40.7128, longitude: -74.0060, standardMeridian: -75, timeZoneID: "America/New_York"),
        BirthCity(id: "san_francisco", nameZh: "舊金山", nameEn: "San Francisco", country: "US", latitude: 37.7749, longitude: -122.4194, standardMeridian: -120, timeZoneID: "America/Los_Angeles"),
        BirthCity(id: "los_angeles", nameZh: "洛杉磯", nameEn: "Los Angeles", country: "US", latitude: 34.0522, longitude: -118.2437, standardMeridian: -120, timeZoneID: "America/Los_Angeles"),
        BirthCity(id: "chicago", nameZh: "芝加哥", nameEn: "Chicago", country: "US", latitude: 41.8781, longitude: -87.6298, standardMeridian: -90, timeZoneID: "America/Chicago"),
        BirthCity(id: "seattle", nameZh: "西雅圖", nameEn: "Seattle", country: "US", latitude: 47.6062, longitude: -122.3321, standardMeridian: -120, timeZoneID: "America/Los_Angeles"),
        BirthCity(id: "toronto", nameZh: "多倫多", nameEn: "Toronto", country: "CA", latitude: 43.6532, longitude: -79.3832, standardMeridian: -75, timeZoneID: "America/Toronto"),
        BirthCity(id: "vancouver", nameZh: "溫哥華", nameEn: "Vancouver", country: "CA", latitude: 49.2827, longitude: -123.1207, standardMeridian: -120, timeZoneID: "America/Vancouver"),
        BirthCity(id: "london", nameZh: "倫敦", nameEn: "London", country: "GB", latitude: 51.5074, longitude: -0.1278, standardMeridian: 0, timeZoneID: "Europe/London"),
        BirthCity(id: "paris", nameZh: "巴黎", nameEn: "Paris", country: "FR", latitude: 48.8566, longitude: 2.3522, standardMeridian: 15, timeZoneID: "Europe/Paris"),
        BirthCity(id: "berlin", nameZh: "柏林", nameEn: "Berlin", country: "DE", latitude: 52.5200, longitude: 13.4050, standardMeridian: 15, timeZoneID: "Europe/Berlin"),
        BirthCity(id: "hong_kong", nameZh: "香港", nameEn: "Hong Kong", country: "HK", latitude: 22.3193, longitude: 114.1694, standardMeridian: 120, timeZoneID: "Asia/Hong_Kong"),
        BirthCity(id: "taipei", nameZh: "台北", nameEn: "Taipei", country: "TW", latitude: 25.0330, longitude: 121.5654, standardMeridian: 120, timeZoneID: "Asia/Taipei"),
        BirthCity(id: "beijing", nameZh: "北京", nameEn: "Beijing", country: "CN", latitude: 39.9042, longitude: 116.4074, standardMeridian: 120, timeZoneID: "Asia/Shanghai"),
        BirthCity(id: "shanghai", nameZh: "上海", nameEn: "Shanghai", country: "CN", latitude: 31.2304, longitude: 121.4737, standardMeridian: 120, timeZoneID: "Asia/Shanghai"),
        BirthCity(id: "shenzhen", nameZh: "深圳", nameEn: "Shenzhen", country: "CN", latitude: 22.5431, longitude: 114.0579, standardMeridian: 120, timeZoneID: "Asia/Shanghai"),
        BirthCity(id: "chengdu", nameZh: "成都", nameEn: "Chengdu", country: "CN", latitude: 30.5728, longitude: 104.0668, standardMeridian: 120, timeZoneID: "Asia/Shanghai"),
        BirthCity(id: "urumqi", nameZh: "烏魯木齊", nameEn: "Urumqi", country: "CN", latitude: 43.8256, longitude: 87.6168, standardMeridian: 120, timeZoneID: "Asia/Shanghai"),
        BirthCity(id: "singapore", nameZh: "新加坡", nameEn: "Singapore", country: "SG", latitude: 1.3521, longitude: 103.8198, standardMeridian: 120, timeZoneID: "Asia/Singapore"),
        BirthCity(id: "tokyo", nameZh: "東京", nameEn: "Tokyo", country: "JP", latitude: 35.6762, longitude: 139.6503, standardMeridian: 135, timeZoneID: "Asia/Tokyo"),
        BirthCity(id: "seoul", nameZh: "首爾", nameEn: "Seoul", country: "KR", latitude: 37.5665, longitude: 126.9780, standardMeridian: 135, timeZoneID: "Asia/Seoul"),
        BirthCity(id: "sydney", nameZh: "雪梨", nameEn: "Sydney", country: "AU", latitude: -33.8688, longitude: 151.2093, standardMeridian: 150, timeZoneID: "Australia/Sydney"),
        BirthCity(id: "melbourne", nameZh: "墨爾本", nameEn: "Melbourne", country: "AU", latitude: -37.8136, longitude: 144.9631, standardMeridian: 150, timeZoneID: "Australia/Melbourne"),
    ]

    public static func search(_ query: String) -> [BirthCity] {
        let q = query.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
        guard !q.isEmpty else { return Array(catalog.prefix(10)) }
        return catalog.filter {
            $0.nameEn.lowercased().contains(q)
                || $0.nameZh.contains(q)
                || $0.country.lowercased().contains(q)
                || $0.id.contains(q)
        }
    }
}

// MARK: - True Solar Time & Astronomical Solar Terms

public struct TrueSolarCalibration: Codable, Sendable, Equatable {
    public let longitudeOffsetMinutes: Double
    public let equationOfTimeMinutes: Double
    public let dstAdjustmentMinutes: Double
    public let totalOffsetMinutes: Double
    public let adjustedYear: Int
    public let adjustedMonth: Int
    public let adjustedDay: Int
    public let adjustedHour: Int
    public let adjustedMinute: Int
    public let shichenChanged: Bool
    public let minutesToShichenBoundary: Int
    public let boundaryWarning: Bool
}

public enum AstronomicalCalendar {
    public static let stems = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"]
    public static let branches = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"]
    public static let animalsEn = ["Rat", "Ox", "Tiger", "Rabbit", "Dragon", "Snake", "Horse", "Goat", "Monkey", "Rooster", "Dog", "Pig"]
    public static let animalsZh = ["鼠", "牛", "虎", "兔", "龍", "蛇", "馬", "羊", "猴", "雞", "狗", "豬"]

    public static let stemElements: [DaimonElement] = [.wood, .wood, .fire, .fire, .earth, .earth, .metal, .metal, .water, .water]
    public static let branchElements: [DaimonElement] = [.water, .earth, .wood, .wood, .earth, .fire, .fire, .earth, .metal, .metal, .earth, .water]

    public static let hiddenStemsByBranch: [[(stem: String, weight: Double)]] = [
        [("癸", 1.0)],                                  // 子
        [("己", 0.6), ("癸", 0.3), ("辛", 0.1)],        // 丑
        [("甲", 0.6), ("丙", 0.3), ("戊", 0.1)],        // 寅
        [("乙", 1.0)],                                  // 卯
        [("戊", 0.6), ("乙", 0.3), ("癸", 0.1)],        // 辰
        [("丙", 0.6), ("庚", 0.3), ("戊", 0.1)],        // 巳
        [("丁", 0.7), ("己", 0.3)],                     // 午
        [("己", 0.6), ("丁", 0.3), ("乙", 0.1)],        // 未
        [("庚", 0.6), ("壬", 0.3), ("戊", 0.1)],        // 申
        [("辛", 1.0)],                                  // 酉
        [("戊", 0.6), ("辛", 0.3), ("丁", 0.1)],        // 戌
        [("壬", 0.7), ("甲", 0.3)],                     // 亥
    ]

    public static let changShengStagesZh = ["長生", "沐浴", "冠帶", "臨官", "帝旺", "衰", "病", "死", "墓", "絕", "胎", "養"]
    public static let changShengStagesEn = ["Birth", "Bath", "Crown", "Official", "Peak", "Decline", "Illness", "Stillness", "Vault", "Extinction", "Embryo", "Nurture"]
    private static let changShengStartBranch = [11, 6, 2, 9, 2, 9, 5, 0, 8, 3]

    public static let monthJieDefs: [(name: String, targetDeg: Double, branchIdx: Int)] = [
        ("小寒", 285.0, 1),
        ("立春", 315.0, 2),
        ("驚蟄", 345.0, 3),
        ("清明", 15.0,  4),
        ("立夏", 45.0,  5),
        ("芒種", 75.0,  6),
        ("小暑", 105.0, 7),
        ("立秋", 135.0, 8),
        ("白露", 165.0, 9),
        ("寒露", 195.0, 10),
        ("立冬", 225.0, 11),
        ("大雪", 255.0, 0),
    ]

    public static func julianDayUTC(year: Int, month: Int, day: Int, hour: Int = 12, minute: Int = 0, second: Double = 0) -> Double {
        var y = year
        var m = month
        if m <= 2 {
            y -= 1
            m += 12
        }
        let a = Int(floor(Double(y) / 100.0))
        let b = 2 - a + Int(floor(Double(a) / 4.0))
        let dayFraction = (Double(hour) + Double(minute) / 60.0 + second / 3600.0) / 24.0
        return floor(365.25 * Double(y + 4716))
            + floor(30.6001 * Double(m + 1))
            + Double(day) + dayFraction + Double(b) - 1524.5
    }

    public static func sunApparentLongitude(jd: Double) -> Double {
        let t = (jd - 2451545.0) / 36525.0
        let l0 = normDeg(280.46646 + 36000.76983 * t + 0.0003032 * t * t)
        let m = normDeg(357.52911 + 35999.05029 * t - 0.0001537 * t * t)
        let mRad = m * .pi / 180.0
        let c = (1.914602 - 0.004817 * t - 0.000014 * t * t) * sin(mRad)
            + (0.019993 - 0.000101 * t) * sin(2 * mRad)
            + 0.000289 * sin(3 * mRad)
        let sunTrueLon = l0 + c
        let omega = (125.04 - 1934.136 * t) * .pi / 180.0
        let apparent = sunTrueLon - 0.00569 - 0.00478 * sin(omega)
        return normDeg(apparent)
    }

    public static func findSolarTermJD(targetDeg: Double, nearJD approxJD: Double) -> Double {
        var jd = approxJD
        for _ in 0..<12 {
            let lon = sunApparentLongitude(jd: jd)
            var diff = targetDeg - lon
            while diff > 180 { diff -= 360 }
            while diff < -180 { diff += 360 }
            if abs(diff) < 1e-5 { break }
            jd += diff / 0.98564736
        }
        return jd
    }

    private static let approxMonthDay: [(month: Int, day: Int)] = [
        (1, 6), (2, 4), (3, 6), (4, 5), (5, 5), (6, 6),
        (7, 7), (8, 8), (9, 8), (10, 8), (11, 7), (12, 7),
    ]

    public static func monthJieMomentsUTC(year: Int) -> [(name: String, jdUTC: Double, branchIdx: Int)] {
        monthJieDefs.enumerated().map { idx, def in
            let approx = julianDayUTC(year: year, month: approxMonthDay[idx].month, day: approxMonthDay[idx].day, hour: 12)
            let exact = findSolarTermJD(targetDeg: def.targetDeg, nearJD: approx)
            return (def.name, exact, def.branchIdx)
        }
    }

    public static func equationOfTimeMinutes(year: Int, month: Int, day: Int, hour: Int = 12) -> Double {
        let isLeap = (year % 4 == 0 && year % 100 != 0) || (year % 400 == 0)
        let daysInYear = isLeap ? 366.0 : 365.0
        var cal = Calendar(identifier: .gregorian)
        cal.timeZone = TimeZone(secondsFromGMT: 0)!
        let comps = DateComponents(year: year, month: month, day: day)
        let doy = Double(cal.ordinality(of: .day, in: .year, for: cal.date(from: comps) ?? Date()) ?? 1)
        let gamma = (2.0 * .pi / daysInYear) * (doy - 1.0 + (Double(hour) - 12.0) / 24.0)
        return 229.18 * (
            0.000075
            + 0.001868 * cos(gamma)
            - 0.032077 * sin(gamma)
            - 0.014615 * cos(2 * gamma)
            - 0.040849 * sin(2 * gamma)
        )
    }

    public static func historicalUTCOffsetMinutes(
        timeZoneID: String,
        year: Int, month: Int, day: Int, hour: Int, minute: Int
    ) -> Int? {
        guard let tz = TimeZone(identifier: timeZoneID) else { return nil }
        var cal = Calendar(identifier: .gregorian)
        cal.timeZone = tz
        let comps = DateComponents(year: year, month: month, day: day, hour: hour, minute: minute, second: 0)
        guard let date = cal.date(from: comps) else { return nil }
        return tz.secondsFromGMT(for: date) / 60
    }

    public static func calibrateTrueSolarTime(
        year: Int, month: Int, day: Int, hour: Int, minute: Int,
        longitude: Double?, standardMeridian: Double = 120.0, timeZoneID: String? = nil,
        applyTrueSolar: Bool = true
    ) -> TrueSolarCalibration {
        var dstAdj = 0.0
        if applyTrueSolar, let tzID = timeZoneID,
           let utcMinutes = historicalUTCOffsetMinutes(timeZoneID: tzID, year: year, month: month, day: day, hour: hour, minute: minute) {
            dstAdj = standardMeridian * 4.0 - Double(utcMinutes)
        }

        let lonMin = (applyTrueSolar && longitude != nil) ? (longitude! - standardMeridian) * 4.0 : 0.0
        let eotMin = (applyTrueSolar && longitude != nil) ? equationOfTimeMinutes(year: year, month: month, day: day, hour: hour) : 0.0
        let total = applyTrueSolar ? (dstAdj + lonMin + eotMin) : 0.0

        var utcCal = Calendar(identifier: .gregorian)
        utcCal.timeZone = TimeZone(secondsFromGMT: 0)!
        let baseDate = utcCal.date(from: DateComponents(year: year, month: month, day: day, hour: hour, minute: minute)) ?? Date()
        let adjDate = baseDate.addingTimeInterval(total.rounded() * 60.0)
        let adjComps = utcCal.dateComponents([.year, .month, .day, .hour, .minute], from: adjDate)

        let ay = adjComps.year ?? year
        let am = adjComps.month ?? month
        let ad = adjComps.day ?? day
        let ah = adjComps.hour ?? hour
        let amin = adjComps.minute ?? minute

        let shichenIdx: (Int) -> Int = { h in ((h + 1) % 24) / 2 }
        let dist = distanceToShichenBoundary(hour: ah, minute: amin)

        return TrueSolarCalibration(
            longitudeOffsetMinutes: (lonMin * 10).rounded() / 10,
            equationOfTimeMinutes: (eotMin * 10).rounded() / 10,
            dstAdjustmentMinutes: (dstAdj * 10).rounded() / 10,
            totalOffsetMinutes: (total * 10).rounded() / 10,
            adjustedYear: ay,
            adjustedMonth: am,
            adjustedDay: ad,
            adjustedHour: ah,
            adjustedMinute: amin,
            shichenChanged: shichenIdx(hour) != shichenIdx(ah),
            minutesToShichenBoundary: dist,
            boundaryWarning: dist <= 15
        )
    }

    public static func distanceToShichenBoundary(hour: Int, minute: Int) -> Int {
        let total = hour * 60 + minute
        var best = 1440
        for i in 0..<12 {
            let boundary = (i * 2 + 1) * 60
            let diff = abs(total - boundary)
            best = min(best, min(diff, 1440 - diff))
        }
        return best
    }

    public static func changSheng(stemIdx: Int, branchIdx: Int) -> (zh: String, en: String) {
        let start = changShengStartBranch[stemIdx]
        let isYang = stemIdx % 2 == 0
        let offset = isYang ? (branchIdx - start + 12) % 12 : (start - branchIdx + 12) % 12
        return (changShengStagesZh[offset], changShengStagesEn[offset])
    }

    public static func tenGod(dayStemIdx: Int, otherStemIdx: Int) -> (zh: String, en: String, archetypeEn: String) {
        let dmEl = dayStemIdx / 2
        let otEl = otherStemIdx / 2
        let samePolarity = (dayStemIdx % 2) == (otherStemIdx % 2)
        let diff = (otEl - dmEl + 5) % 5
        switch (diff, samePolarity) {
        case (0, true):  return ("比肩", "Companion", "Autonomous Spine")
        case (0, false): return ("劫財", "Rob Wealth", "Competitive Catalyst")
        case (1, true):  return ("食神", "Eating God", "Natural Craft")
        case (1, false): return ("傷官", "Hurting Officer", "Iconoclast Edge")
        case (2, true):  return ("偏財", "Indirect Wealth", "Asymmetric Windfall")
        case (2, false): return ("正財", "Direct Wealth", "Compounding Stewardship")
        case (3, true):  return ("七殺", "Seven Killings", "Crucible Command")
        case (3, false): return ("正官", "Direct Officer", "Earned Mandate")
        case (4, true):  return ("偏印", "Indirect Resource", "Oblique Intuition")
        default:         return ("正印", "Direct Resource", "Deep Sanctuary")
        }
    }

    public static func normDeg(_ deg: Double) -> Double {
        var r = deg.truncatingRemainder(dividingBy: 360.0)
        if r < 0 { r += 360.0 }
        return r
    }
}

// MARK: - Complete BaZi 3.0 Chart Structures & Calculator

public struct BaZiPillar: Codable, Sendable, Equatable {
    public let stem: String
    public let branch: String
    public let stemIdx: Int
    public let branchIdx: Int
    public let stemElement: DaimonElement
    public let branchElement: DaimonElement
    public let isYang: Bool
    public let tenGodZh: String
    public let tenGodEn: String
    public let archetypeEn: String
    public let changShengZh: String
    public let changShengEn: String
    public let hiddenStems: [String]
    public let hiddenWeights: [Double]

    public var ganZhi: String { "\(stem)\(branch)" }
}

public struct DecadeLuckPillar: Identifiable, Codable, Sendable, Equatable {
    public var id: String { "\(ganZhi)-\(startYear)" }
    public let ganZhi: String
    public let stem: String
    public let branch: String
    public let startAge: Int
    public let endAge: Int
    public let startYear: Int
    public let endYear: Int
    public let tenGodZh: String
    public let archetypeEn: String
    public let changShengZh: String
    public let score: Int
    public let phase: String
    public let isCurrent: Bool
}

public struct AnnualTimingNode: Identifiable, Codable, Sendable, Equatable {
    public var id: Int { year }
    public let year: Int
    public let age: Int
    public let ganZhi: String
    public let decadeGanZhi: String
    public let tenGodZh: String
    public let tenGodEn: String
    public let score: Int
    public let momentum: String
    public let headlineEn: String
    public let headlineZh: String
    public let verificationCueEn: String
    public let verificationCueZh: String
    public let isCurrent: Bool
}

public struct ShichenCandidate: Codable, Sendable, Equatable {
    public let branch: String
    public let span: String
    public let ganZhi: String
    public let triggersDayClash: Bool
}

public struct ThreePillarSensitivity: Codable, Sendable, Equatable {
    public let stabilityPercent: Int
    public let consensusStrength: String
    public let invariantTruthsEn: [String]
    public let invariantTruthsZh: [String]
    public let candidateBranches: [ShichenCandidate]
}

public struct BaZiChart: Codable, Sendable, Equatable {
    public let year: BaZiPillar
    public let month: BaZiPillar
    public let day: BaZiPillar
    public let hour: BaZiPillar?
    public var hourKnown: Bool { hour != nil }
    public let calibration: TrueSolarCalibration
    public let activeSolarTermName: String
    public let minutesSinceSolarTerm: Int
    public let elementPercentages: [DaimonElement: Int]
    public let strength: String
    public let isFollowStructure: Bool
    public let favorableElements: [DaimonElement]
    public let unfavorableElements: [DaimonElement]
    public let guardianTitleEn: String
    public let guardianTitleZh: String
    public let daylightAuraEn: String
    public let daylightAuraZh: String
    public let midnightShadowEn: String
    public let midnightShadowZh: String
    public let stemTransformations: [String]
    public let branchInteractions: [String]
    public let voidBranches: [String]
    public let decades: [DecadeLuckPillar]
    public let annualTimeline: [AnnualTimingNode]
    public let threePillarSensitivity: ThreePillarSensitivity?
}

public enum BaZiEngine {
    public enum Gender: String, Codable, Sendable {
        case male
        case female
    }

    public static func calculate(
        year: Int,
        month: Int,
        day: Int,
        hour: Int?,
        minute: Int = 0,
        gender: Gender = .female,
        longitude: Double? = nil,
        standardMeridian: Double = 120.0,
        timeZoneID: String? = nil,
        applyTrueSolar: Bool = false,
        dayBoundarySect: Int = 1,
        skipSensitivitySweep: Bool = false
    ) -> BaZiChart {
        let isHourKnown = (hour != nil)
        let rawHour = hour ?? 12
        let rawMinute = isHourKnown ? max(0, min(59, minute)) : 0

        let cal = AstronomicalCalendar.calibrateTrueSolarTime(
            year: year, month: month, day: day, hour: rawHour, minute: rawMinute,
            longitude: longitude, standardMeridian: standardMeridian, timeZoneID: timeZoneID,
            applyTrueSolar: isHourKnown && applyTrueSolar
        )

        let standardOffsetHours = standardMeridian / 15.0
        let localJD = AstronomicalCalendar.julianDayUTC(
            year: cal.adjustedYear, month: cal.adjustedMonth, day: cal.adjustedDay,
            hour: cal.adjustedHour, minute: cal.adjustedMinute
        )
        let birthJDUTC = localJD - standardOffsetHours / 24.0

        let allJie = (
            AstronomicalCalendar.monthJieMomentsUTC(year: cal.adjustedYear - 1)
            + AstronomicalCalendar.monthJieMomentsUTC(year: cal.adjustedYear)
            + AstronomicalCalendar.monthJieMomentsUTC(year: cal.adjustedYear + 1)
        ).sorted { $0.jdUTC < $1.jdUTC }

        let liChunThisYear = AstronomicalCalendar.monthJieMomentsUTC(year: cal.adjustedYear)
            .first { $0.name == "立春" }!.jdUTC
        let baziYear = birthJDUTC >= liChunThisYear ? cal.adjustedYear : (cal.adjustedYear - 1)
        let yearIdx60 = ((baziYear - 4) % 60 + 60) % 60
        let yearStemIdx = yearIdx60 % 10
        let yearBranchIdx = yearIdx60 % 12

        var prevJie = allJie.first!
        var nextJie = allJie.last!
        for i in 0..<(allJie.count - 1) {
            if birthJDUTC >= allJie[i].jdUTC && birthJDUTC < allJie[i + 1].jdUTC {
                prevJie = allJie[i]
                nextJie = allJie[i + 1]
                break
            }
        }
        let monthBranchIdx = prevJie.branchIdx
        let monthOrderFromYin = (monthBranchIdx - 2 + 12) % 12
        let monthStemIdx = (((yearStemIdx % 5) * 2 + 2) + monthOrderFromYin) % 10

        let jdnNoon = Int(floor(AstronomicalCalendar.julianDayUTC(
            year: cal.adjustedYear, month: cal.adjustedMonth, day: cal.adjustedDay, hour: 12
        ) + 0.5))
        let lateZiAdvance = (isHourKnown && cal.adjustedHour == 23 && dayBoundarySect == 1) ? 1 : 0
        let dayIdx60 = ((jdnNoon + lateZiAdvance + 49) % 60 + 60) % 60
        let dayStemIdx = dayIdx60 % 10
        let dayBranchIdx = dayIdx60 % 12

        let hourBranchIdx = ((cal.adjustedHour + 1) % 24) / 2
        let hourStemBaseDay = (isHourKnown && cal.adjustedHour == 23 && dayBoundarySect == 2) ? ((dayStemIdx + 1) % 10) : dayStemIdx
        let hourStemIdx = ((hourStemBaseDay % 5) * 2 + hourBranchIdx) % 10

        let yearPillar = makePillar(dayStemIdx: dayStemIdx, stemIdx: yearStemIdx, branchIdx: yearBranchIdx, isDayMaster: false)
        let monthPillar = makePillar(dayStemIdx: dayStemIdx, stemIdx: monthStemIdx, branchIdx: monthBranchIdx, isDayMaster: false)
        let dayPillar = makePillar(dayStemIdx: dayStemIdx, stemIdx: dayStemIdx, branchIdx: dayBranchIdx, isDayMaster: true)
        let hourPillar = isHourKnown ? makePillar(dayStemIdx: dayStemIdx, stemIdx: hourStemIdx, branchIdx: hourBranchIdx, isDayMaster: false) : nil

        let activePillars: [(BaZiPillar, Double)] = isHourKnown
            ? [(yearPillar, 1.0), (monthPillar, 1.85), (dayPillar, 1.25), (hourPillar!, 0.95)]
            : [(yearPillar, 1.0), (monthPillar, 1.85), (dayPillar, 1.25)]

        var scores = [Double](repeating: 0, count: 5)
        for (p, w) in activePillars {
            scores[p.stemElement.rawValue] += 2.0
            scores[p.branchElement.rawValue] += 1.4 * w
            for (idx, hs) in p.hiddenStems.enumerated() {
                if let hsi = AstronomicalCalendar.stems.firstIndex(of: hs) {
                    let el = AstronomicalCalendar.stemElements[hsi]
                    scores[el.rawValue] += 1.4 * p.hiddenWeights[idx] * w
                }
            }
        }
        let totalScore = max(1.0, scores.reduce(0, +))
        var pctMap: [DaimonElement: Int] = [:]
        for el in DaimonElement.allCases {
            pctMap[el] = Int((scores[el.rawValue] / totalScore * 100.0).rounded())
        }

        let dmEl = dayPillar.stemElement
        let resourceEl = dmEl.resourceParent
        let outputEl = dmEl.generatedChild
        let controlEl = dmEl.controlledTarget
        var support = Double((pctMap[dmEl] ?? 0) + (pctMap[resourceEl] ?? 0))
        if monthPillar.branchElement == dmEl { support += 12 }
        else if monthPillar.branchElement == resourceEl { support += 8 }
        else { support -= 9 }

        let dominant = DaimonElement.allCases.max { (pctMap[$0] ?? 0) < (pctMap[$1] ?? 0) } ?? .earth
        let isFollow = support < 15 && (pctMap[dmEl] ?? 0) < 10 && (pctMap[dominant] ?? 0) >= 45

        let strength: String
        let favorable: [DaimonElement]
        let unfavorable: [DaimonElement]
        if isFollow {
            strength = "weak"
            favorable = [dominant, dominant.generatedChild]
            unfavorable = [dmEl, resourceEl]
        } else if support >= 50 {
            strength = "strong"
            favorable = [outputEl, controlEl]
            unfavorable = [dmEl, resourceEl]
        } else if support <= 32 {
            strength = "weak"
            favorable = [resourceEl, dmEl]
            unfavorable = [controlEl, outputEl]
        } else {
            strength = "balanced"
            let sortedAsc = DaimonElement.allCases.sorted { (pctMap[$0] ?? 0) < (pctMap[$1] ?? 0) }
            favorable = Array(sortedAsc.prefix(2))
            unfavorable = []
        }

        let void1 = (dayBranchIdx - dayStemIdx + 10 + 12) % 12
        let void2 = (void1 + 1) % 12
        let voidBranches = [AstronomicalCalendar.branches[void1], AstronomicalCalendar.branches[void2]]

        let stemTransforms = detectStemInteractions(pillars: [yearPillar, monthPillar, dayPillar] + (hourPillar.map { [$0] } ?? []), monthElement: monthPillar.branchElement)
        let branchInts = detectBranchInteractions(pillars: [yearPillar, monthPillar, dayPillar] + (hourPillar.map { [$0] } ?? []))

        var decades: [DecadeLuckPillar] = []
        var annuals: [AnnualTimingNode] = []
        if isHourKnown && !skipSensitivitySweep {
            let isYearYang = (yearStemIdx % 2 == 0)
            let forward = (gender == .male && isYearYang) || (gender == .female && !isYearYang)
            let deltaDays = forward ? max(0.0, nextJie.jdUTC - birthJDUTC) : max(0.0, birthJDUTC - prevJie.jdUTC)
            let onsetYears = max(1, min(10, Int((deltaDays / 3.0).rounded())))
            let currentYear = Calendar(identifier: .gregorian).component(.year, from: Date())
            let natalBranchIndices = [yearBranchIdx, monthBranchIdx, dayBranchIdx, hourBranchIdx]

            for step in 1...8 {
                let dStemIdx = ((monthStemIdx + (forward ? step : -step)) % 10 + 10) % 10
                let dBranchIdx = ((monthBranchIdx + (forward ? step : -step)) % 12 + 12) % 12
                let sAge = onsetYears + (step - 1) * 10
                let eAge = sAge + 9
                let sYear = year + sAge
                let eYear = year + eAge
                let tg = AstronomicalCalendar.tenGod(dayStemIdx: dayStemIdx, otherStemIdx: dStemIdx)
                let cs = AstronomicalCalendar.changSheng(stemIdx: dayStemIdx, branchIdx: dBranchIdx)
                let decScore = scorePillar(stemIdx: dStemIdx, branchIdx: dBranchIdx, natalBranches: natalBranchIndices, favorable: favorable, unfavorable: unfavorable)
                let gz = "\(AstronomicalCalendar.stems[dStemIdx])\(AstronomicalCalendar.branches[dBranchIdx])"

                decades.append(DecadeLuckPillar(
                    ganZhi: gz,
                    stem: AstronomicalCalendar.stems[dStemIdx],
                    branch: AstronomicalCalendar.branches[dBranchIdx],
                    startAge: sAge,
                    endAge: eAge,
                    startYear: sYear,
                    endYear: eYear,
                    tenGodZh: tg.zh,
                    archetypeEn: tg.archetypeEn,
                    changShengZh: cs.zh,
                    score: decScore.score,
                    phase: decScore.phase,
                    isCurrent: currentYear >= sYear && currentYear <= eYear
                ))

                for y in sYear...eYear {
                    let yIdx60 = ((y - 4) % 60 + 60) % 60
                    let ys = yIdx60 % 10
                    let yb = yIdx60 % 12
                    let ygz = "\(AstronomicalCalendar.stems[ys])\(AstronomicalCalendar.branches[yb])"
                    let ytg = AstronomicalCalendar.tenGod(dayStemIdx: dayStemIdx, otherStemIdx: ys)
                    let ySc = scorePillar(stemIdx: ys, branchIdx: yb, natalBranches: natalBranchIndices, favorable: favorable, unfavorable: unfavorable)
                    let blended = max(22, min(96, Int((Double(decScore.score) * 0.35 + Double(ySc.score) * 0.65).rounded())))
                    let mom = ySc.clashedSpouse && blended < 70 ? "pivot" : blended >= 73 ? "surge" : blended >= 58 ? "build" : "conserve"
                    annuals.append(AnnualTimingNode(
                        year: y,
                        age: y - year,
                        ganZhi: ygz,
                        decadeGanZhi: gz,
                        tenGodZh: ytg.zh,
                        tenGodEn: ytg.en,
                        score: blended,
                        momentum: mom,
                        headlineEn: "\(ytg.archetypeEn) (\(mom.capitalized) Window)",
                        headlineZh: "\(ytg.zh)主事 · \(mom == "surge" ? "主升出擊年" : mom == "build" ? "複利築底年" : mom == "pivot" ? "結構換道年" : "收斂蓄能年")",
                        verificationCueEn: "Did \(y) mark a decisive shift in \(ytg.archetypeEn.lowercased()) or partnership terms?",
                        verificationCueZh: "回驗 \(y) 年：是否經歷了與「\(ytg.zh)」相關的賽道切換或關鍵承諾？",
                        isCurrent: y == currentYear
                    ))
                }
            }
        }

        var sensitivity: ThreePillarSensitivity? = nil
        if !isHourKnown && !skipSensitivitySweep {
            var counts: [String: Int] = ["strong": 0, "weak": 0, "balanced": 0]
            var cands: [ShichenCandidate] = []
            for scIdx in 0..<12 {
                let sampleH = scIdx * 2
                let sub = calculate(year: year, month: month, day: day, hour: sampleH, gender: gender, skipSensitivitySweep: true)
                counts[sub.strength, default: 0] += 1
                let hgz = sub.hour?.ganZhi ?? ""
                let clash = abs(scIdx - dayBranchIdx) == 6
                let span = scIdx == 0 ? "23:00–00:59" : String(format: "%02d:00–%02d:59", scIdx * 2 - 1, scIdx * 2)
                cands.append(ShichenCandidate(branch: AstronomicalCalendar.branches[scIdx], span: span, ganZhi: hgz, triggersDayClash: clash))
            }
            let top = counts.max { $0.value < $1.value } ?? (key: "balanced", value: 8)
            let stab = Int((Double(top.value) / 12.0 * 100.0).rounded())
            sensitivity = ThreePillarSensitivity(
                stabilityPercent: stab,
                consensusStrength: top.key,
                invariantTruthsEn: [
                    "Day Master (\(dayPillar.stem) \(dayPillar.stemElement.en)) and Day Branch spouse palace (\(dayPillar.branch)) are 100% locked.",
                    "Month Command (\(monthPillar.branch)) governing career temperament is deterministic across all 12 hours."
                ],
                invariantTruthsZh: [
                    "日主「\(dayPillar.stem)\(dayPillar.stemElement.zh)」與日支夫妻宮「\(dayPillar.branch)」100% 鎖定不變。",
                    "月令提綱「\(monthPillar.branch)月」完全確定，不因時辰缺失而漂移。"
                ],
                candidateBranches: cands
            )
        }

        let prism = soulPrism(for: dayStemIdx)
        let minsSinceJie = max(0, Int(((birthJDUTC - prevJie.jdUTC) * 1440.0).rounded()))

        return BaZiChart(
            year: yearPillar,
            month: monthPillar,
            day: dayPillar,
            hour: hourPillar,
            calibration: cal,
            activeSolarTermName: prevJie.name,
            minutesSinceSolarTerm: minsSinceJie,
            elementPercentages: pctMap,
            strength: strength,
            isFollowStructure: isFollow,
            favorableElements: favorable,
            unfavorableElements: unfavorable,
            guardianTitleEn: prism.titleEn,
            guardianTitleZh: prism.titleZh,
            daylightAuraEn: prism.dayEn,
            daylightAuraZh: prism.dayZh,
            midnightShadowEn: prism.nightEn,
            midnightShadowZh: prism.nightZh,
            stemTransformations: stemTransforms,
            branchInteractions: branchInts,
            voidBranches: voidBranches,
            decades: decades,
            annualTimeline: annuals,
            threePillarSensitivity: sensitivity
        )
    }

    private static func makePillar(dayStemIdx: Int, stemIdx: Int, branchIdx: Int, isDayMaster: Bool) -> BaZiPillar {
        let tg = isDayMaster ? (zh: "日主", en: "Day Master", archetypeEn: "Core Self") : AstronomicalCalendar.tenGod(dayStemIdx: dayStemIdx, otherStemIdx: stemIdx)
        let cs = AstronomicalCalendar.changSheng(stemIdx: dayStemIdx, branchIdx: branchIdx)
        let hidden = AstronomicalCalendar.hiddenStemsByBranch[branchIdx]
        return BaZiPillar(
            stem: AstronomicalCalendar.stems[stemIdx],
            branch: AstronomicalCalendar.branches[branchIdx],
            stemIdx: stemIdx,
            branchIdx: branchIdx,
            stemElement: AstronomicalCalendar.stemElements[stemIdx],
            branchElement: AstronomicalCalendar.branchElements[branchIdx],
            isYang: stemIdx % 2 == 0,
            tenGodZh: tg.zh,
            tenGodEn: tg.en,
            archetypeEn: tg.archetypeEn,
            changShengZh: cs.zh,
            changShengEn: cs.en,
            hiddenStems: hidden.map(\.stem),
            hiddenWeights: hidden.map(\.weight)
        )
    }

    private static func scorePillar(
        stemIdx: Int, branchIdx: Int, natalBranches: [Int],
        favorable: [DaimonElement], unfavorable: [DaimonElement]
    ) -> (score: Int, phase: String, clashedSpouse: Bool) {
        let sEl = AstronomicalCalendar.stemElements[stemIdx]
        let bEl = AstronomicalCalendar.branchElements[branchIdx]
        var s = 56
        if favorable.contains(sEl) { s += 14 }
        if favorable.contains(bEl) { s += 16 }
        if unfavorable.contains(sEl) { s -= 12 }
        if unfavorable.contains(bEl) { s -= 14 }
        var clashedSpouse = false
        for (idx, nb) in natalBranches.enumerated() {
            if abs(branchIdx - nb) == 6 {
                s -= (idx == 2 ? 9 : 6)
                if idx == 2 { clashedSpouse = true }
            }
        }
        let clamped = max(24, min(94, s))
        let phase = (clashedSpouse && clamped < 68) ? "pivot" : clamped >= 74 ? "surge" : clamped >= 58 ? "build" : "conserve"
        return (clamped, phase, clashedSpouse)
    }

    private static func detectStemInteractions(pillars: [BaZiPillar], monthElement: DaimonElement) -> [String] {
        var out: [String] = []
        let comboTargets: [Int: DaimonElement] = [0: .earth, 1: .metal, 2: .water, 3: .wood, 4: .fire]
        for i in 0..<pillars.count {
            for j in (i + 1)..<pillars.count {
                let a = pillars[i].stemIdx
                let b = pillars[j].stemIdx
                if abs(a - b) == 5 {
                    let pairIdx = min(a, b)
                    let target = comboTargets[pairIdx] ?? .earth
                    let trueTransform = (j - i == 1) && (monthElement == target || monthElement.generatedChild == target)
                    out.append("\(pillars[i].stem)\(pillars[j].stem)\(trueTransform ? "真合化\(target.zh)" : "合絆")")
                } else if abs(a - b) == 6 {
                    out.append("\(pillars[i].stem)\(pillars[j].stem)相沖")
                }
            }
        }
        return out
    }

    private static func detectBranchInteractions(pillars: [BaZiPillar]) -> [String] {
        var out: [String] = []
        for i in 0..<pillars.count {
            for j in (i + 1)..<pillars.count {
                let a = pillars[i].branchIdx
                let b = pillars[j].branchIdx
                if abs(a - b) == 6 {
                    out.append("\(pillars[i].branch)\(pillars[j].branch)六沖")
                } else if (a + b) % 12 == 1 {
                    out.append("\(pillars[i].branch)\(pillars[j].branch)六合")
                }
            }
        }
        return out
    }

    private static func soulPrism(for stemIdx: Int) -> (titleEn: String, titleZh: String, dayEn: String, dayZh: String, nightEn: String, nightZh: String) {
        switch stemIdx {
        case 0: return ("The Canopy Sovereign · Jia Wood", "蒼林守界使 · 甲木", "Load-bearing spine and clear principles under pressure.", "外顯秩序感強、扛得住事，越混亂越像定海神針。", "At 2 AM you rarely know how to put the armor down or ask for help.", "凌晨兩點極難示弱，寧可獨自扛下雙倍重量也不願低頭。")
        case 1: return ("The Sylvan Weaver · Yi Wood", "幽篁聽風使 · 乙木", "Graceful adaptation and nuanced room-reading.", "溫和有分寸、極善察言觀色，懂得順勢破局。", "At 2 AM you replay subtle shifts in tone while guarding an unyielding private line.", "深夜易反覆咀嚼細節，溫和背後藏著絕不退讓的隱秘底線。")
        case 2: return ("The Solar Herald · Bing Fire", "曜日司辰使 · 丙火", "Candid warmth and unmistakable catalytic momentum.", "坦蕩熾熱、討厭彎繞，能瞬間點燃團隊與場域。", "At 2 AM you warm everyone else yet doubt anyone can hold your ember state.", "照亮所有人，深夜卻極少相信有人能接住你熄火時的疲憊。")
        case 3: return ("The Nocturne Flame · Ding Fire", "星燈觀心使 · 丁火", "Measured poise with psychological X-ray precision.", "外靜內熾、克制有禮，開口總能直指核心痛處。", "At 2 AM your mind refuses to dim, stress-testing motives in silence.", "精神長年處於高敏微燃狀態，深夜極易陷入深度推演。")
        case 4: return ("The Mountain Warden · Wu Earth", "崑崙鎮岳使 · 戊土", "High-trust gravity and institutional containment.", "沉穩重諾、情緒不外露，關鍵時刻穩住大局。", "At 2 AM unspoken weight calcifies into stubborn silence.", "習慣把焦慮壓進沉默裡獨自消化，超載也難開口喊停。")
        case 5: return ("The Orchard Keeper · Ji Earth", "息壤司農使 · 己土", "Quiet craftsmanship that makes complex systems work.", "周到務實、不顯山露水，能把散亂局面梳理妥帖。", "At 2 AM resentment whispers when over-accommodation leaves your own desires last.", "總替他人兜底，深夜算帳才驚覺把自己的渴望排在最後。")
        case 6: return ("The Tempered Blade · Geng Metal", "霜刃斷機使 · 庚金", "Surgical decisiveness and zero tolerance for rot.", "乾脆利落、重結果，敢於揮刀止損不拖泥帶水。", "At 2 AM the blade turns inward with fierce impatience toward imperfection.", "刀鋒對外也對內，深夜對不夠快的自己極度苛刻。")
        case 7: return ("The Prism Jeweler · Xin Metal", "瑤光鑑微使 · 辛金", "Crystalline standards and aristocratic discernment.", "體面精緻、審美挑剔，一眼看穿虛假與粗糙。", "At 2 AM coarseness aches behind cool, guarded pride.", "自尊極薄極敏，表面雲淡風輕，心底難原諒失禮與平庸。")
        case 8: return ("The Tidal Navigator · Ren Water", "滄溟巡潮使 · 壬水", "Panoramic intelligence and strategic fluidity.", "視野極廣、反應極快，善於跨週期調動全局勢能。", "At 2 AM boundless optionality turns into existential restlessness.", "看穿太多可能性反而難定錨，深夜常有不知停靠何處的漂泊感。")
        default: return ("The Mist Oracle · Gui Water", "玄淵聽露使 · 癸水", "Understated empathy backed by uncanny peripheral radar.", "低調內斂讓人毫無防備，實則把每張底牌看得通透。", "At 2 AM porous sensitivity pulls you into private withdrawal.", "情緒滲透力極強，深夜需要徹底切斷外界雜訊獨處回血。")
        }
    }
}
