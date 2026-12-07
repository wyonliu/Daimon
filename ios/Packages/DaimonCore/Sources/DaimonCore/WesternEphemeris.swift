import Foundation

// MARK: - Western Analytical Ephemeris, Houses & Live Transits (Jean Meeus)

public enum ZodiacSign: Int, CaseIterable, Codable, Sendable {
    case aries = 0, taurus, gemini, cancer, leo, virgo
    case libra, scorpio, sagittarius, capricorn, aquarius, pisces

    public var en: String {
        ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
         "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"][rawValue]
    }

    public var zh: String {
        ["牡羊座", "金牛座", "雙子座", "巨蟹座", "獅子座", "處女座",
         "天秤座", "天蠍座", "射手座", "摩羯座", "水瓶座", "雙魚座"][rawValue]
    }

    public var symbol: String {
        ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"][rawValue]
    }
}

public struct PlanetaryPlacement: Identifiable, Codable, Sendable, Equatable {
    public var id: String { body }
    public let body: String
    public let bodyZh: String
    public let symbol: String
    public let longitude: Double
    public let sign: ZodiacSign
    public let degreeInSign: Int
    public let minuteInSign: Int
    public let retrograde: Bool
    public let houseWholeSign: Int?
    public let housePlacidus: Int?
}

public struct AstrologicalAspect: Identifiable, Codable, Sendable, Equatable {
    public var id: String { "\(bodyA)-\(type)-\(bodyB)" }
    public let bodyA: String
    public let bodyB: String
    public let type: String // Conjunction | Opposition | Square | Trine | Sextile
    public let angle: Int
    public let orb: Double
    public let nature: String // harmonious | dynamic | intense
}

public struct TransitTrigger: Identifiable, Codable, Sendable, Equatable {
    public var id: String { "\(transitingBody)-\(aspect)-\(natalBody)" }
    public let transitingBody: String
    public let natalBody: String
    public let aspect: String
    public let orb: Double
    public let themeEn: String
    public let themeZh: String
}

public struct WesternNatalAstrolabe: Codable, Sendable, Equatable {
    public let precisionMode: String // full-ephemeris | noon-ephemeris
    public let planets: [PlanetaryPlacement]
    public let ascendant: PlanetaryPlacement?
    public let midheaven: PlanetaryPlacement?
    public let aspects: [AstrologicalAspect]
    public let liveTransits: [TransitTrigger]
}

public enum WesternEphemerisEngine {
    public static func calculate(
        year: Int,
        month: Int,
        day: Int,
        hour: Int?,
        minute: Int = 0,
        latitude: Double? = nil,
        longitude: Double? = nil,
        timeZoneID: String? = nil,
        transitDate: Date = Date()
    ) -> WesternNatalAstrolabe {
        let hourKnown = (hour != nil)
        let h = hour ?? 12
        let m = hourKnown ? minute : 0

        let utcOffsetMin: Int = {
            if hourKnown, let tz = timeZoneID,
               let off = AstronomicalCalendar.historicalUTCOffsetMinutes(timeZoneID: tz, year: year, month: month, day: day, hour: h, minute: m) {
                return off
            }
            if let lon = longitude {
                return Int((lon / 15.0).rounded()) * 60
            }
            return 0
        }()

        let localJD = AstronomicalCalendar.julianDayUTC(year: year, month: month, day: day, hour: h, minute: m)
        let jdUTC = localJD - Double(utcOffsetMin) / 1440.0

        var ascLon: Double? = nil
        var mcLon: Double? = nil
        var placidusCusps: [Double]? = nil

        if hourKnown, let lat = latitude, let lon = longitude {
            let angles = computeAscendantAndMC(jdUTC: jdUTC, latitude: lat, longitude: lon)
            ascLon = angles.asc
            mcLon = angles.mc
            placidusCusps = computePlacidusCusps(asc: angles.asc, mc: angles.mc)
        }

        let rawBodies = computeAllBodies(jdUTC: jdUTC)
        let ascSignIdx = ascLon.map { Int(floor($0 / 30.0)) % 12 }

        let planets: [PlanetaryPlacement] = rawBodies.map { b in
            let nextLon = computeBodyLongitude(body: b.name, jdUTC: jdUTC + 0.5)
            var speed = nextLon - b.lon
            if speed > 180 { speed -= 360 }
            if speed < -180 { speed += 360 }
            let signIdx = Int(floor(b.lon / 30.0)) % 12
            let inSign = b.lon - Double(signIdx) * 30.0
            let deg = Int(floor(inSign))
            let minVal = min(59, Int(floor((inSign - Double(deg)) * 60.0)))
            let wsHouse = ascSignIdx.map { ((signIdx - $0 + 12) % 12) + 1 }
            let plHouse = placidusCusps.map { houseIndex(for: b.lon, cusps: $0) }
            return PlanetaryPlacement(
                body: b.name,
                bodyZh: b.zh,
                symbol: b.symbol,
                longitude: (b.lon * 100).rounded() / 100,
                sign: ZodiacSign(rawValue: signIdx) ?? .aries,
                degreeInSign: deg,
                minuteInSign: minVal,
                retrograde: b.name != "Sun" && b.name != "Moon" && speed < 0,
                houseWholeSign: wsHouse,
                housePlacidus: plHouse
            )
        }

        let ascPlacement = ascLon.map { makeAnglePlacement(name: "Ascendant", zh: "上升", symbol: "ASC", lon: $0, house: 1) }
        let mcPlacement = mcLon.map { makeAnglePlacement(name: "Midheaven", zh: "中天", symbol: "MC", lon: $0, house: 10) }

        let aspects = computeNatalAspects(planets: planets)
        let liveTransits = computeLiveTransits(natalPlanets: planets, at: transitDate)

        return WesternNatalAstrolabe(
            precisionMode: (hourKnown && latitude != nil && longitude != nil) ? "full-ephemeris" : "noon-ephemeris",
            planets: planets,
            ascendant: ascPlacement,
            midheaven: mcPlacement,
            aspects: aspects,
            liveTransits: liveTransits
        )
    }

    private static func makeAnglePlacement(name: String, zh: String, symbol: String, lon: Double, house: Int) -> PlanetaryPlacement {
        let signIdx = Int(floor(lon / 30.0)) % 12
        let inSign = lon - Double(signIdx) * 30.0
        let deg = Int(floor(inSign))
        let minVal = min(59, Int(floor((inSign - Double(deg)) * 60.0)))
        return PlanetaryPlacement(
            body: name, bodyZh: zh, symbol: symbol,
            longitude: (lon * 100).rounded() / 100,
            sign: ZodiacSign(rawValue: signIdx) ?? .aries,
            degreeInSign: deg, minuteInSign: minVal,
            retrograde: false, houseWholeSign: house, housePlacidus: house
        )
    }

    private static func computeAllBodies(jdUTC: Double) -> [(name: String, zh: String, symbol: String, lon: Double)] {
        let defs: [(String, String, String)] = [
            ("Sun", "太陽", "☉"), ("Moon", "月亮", "☽"), ("Mercury", "水星", "☿"),
            ("Venus", "金星", "♀"), ("Mars", "火星", "♂"), ("Jupiter", "木星", "♃"),
            ("Saturn", "土星", "♄"), ("Uranus", "天王星", "♅"), ("Neptune", "海王星", "♆"),
            ("Pluto", "冥王星", "♇"), ("NorthNode", "北交點", "☊"),
        ]
        return defs.map { ($0.0, $0.1, $0.2, computeBodyLongitude(body: $0.0, jdUTC: jdUTC)) }
    }

    public static func computeBodyLongitude(body: String, jdUTC: Double) -> Double {
        let t = (jdUTC - 2451545.0) / 36525.0
        switch body {
        case "Sun":
            return AstronomicalCalendar.sunApparentLongitude(jd: jdUTC)
        case "Moon":
            let lp = AstronomicalCalendar.normDeg(218.3164477 + 481267.88123421 * t)
            let d = AstronomicalCalendar.normDeg(297.8501921 + 445267.1114034 * t) * .pi / 180.0
            let m = AstronomicalCalendar.normDeg(357.5291092 + 35999.0502909 * t) * .pi / 180.0
            let mp = AstronomicalCalendar.normDeg(134.9633964 + 477198.8675055 * t) * .pi / 180.0
            let f = AstronomicalCalendar.normDeg(93.2720950 + 483202.0175233 * t) * .pi / 180.0
            let corr = 6.288774 * sin(mp)
                + 1.274027 * sin(2 * d - mp)
                + 0.658314 * sin(2 * d)
                + 0.213618 * sin(2 * mp)
                - 0.185116 * sin(m)
                - 0.114332 * sin(2 * f)
            return AstronomicalCalendar.normDeg(lp + corr)
        case "NorthNode":
            return AstronomicalCalendar.normDeg(125.04452 - 1934.136261 * t)
        default:
            return heliocentricToGeocentric(body: body, t: t, jdUTC: jdUTC)
        }
    }

    private static func heliocentricToGeocentric(body: String, t: Double, jdUTC: Double) -> Double {
        // Earth orbital elements (J2000)
        let earthL = AstronomicalCalendar.normDeg(100.46646 + 35999.37286 * t) * .pi / 180.0
        let earthM = AstronomicalCalendar.normDeg(100.46646 + 35999.37286 * t - 102.93735) * .pi / 180.0
        let earthE = 0.0167086
        let earthV = earthM + 2.0 * earthE * sin(earthM)
        let earthLon = earthL + (earthV - earthM)
        let earthR = 1.000001018 * (1 - earthE * earthE) / (1 + earthE * cos(earthV))
        let ex = earthR * cos(earthLon)
        let ey = earthR * sin(earthLon)

        let el: (l0: Double, l1: Double, a: Double, e: Double, w: Double) = {
            switch body {
            case "Mercury": return (252.2509, 149472.6746, 0.387098, 0.205631, 77.4561)
            case "Venus":   return (181.9798, 58517.8157,  0.723332, 0.006773, 131.5637)
            case "Mars":    return (355.4330, 19140.2993,  1.523679, 0.093405, 336.0602)
            case "Jupiter": return (34.3515,  3034.9057,   5.202603, 0.048498, 14.3312)
            case "Saturn":  return (50.0774,  1222.1138,   9.554909, 0.055546, 93.0572)
            case "Uranus":  return (314.0550, 428.4670,    19.21845, 0.047318, 173.0053)
            case "Neptune": return (304.3487, 218.4862,    30.11039, 0.008606, 48.1203)
            default:        return (238.9288, 145.2078,    39.48169, 0.248808, 224.0668) // Pluto
            }
        }()

        let lDeg = AstronomicalCalendar.normDeg(el.l0 + el.l1 * t)
        let mRad = AstronomicalCalendar.normDeg(lDeg - el.w) * .pi / 180.0
        var ea = mRad
        for _ in 0..<6 {
            ea = ea - (ea - el.e * sin(ea) - mRad) / (1.0 - el.e * cos(ea))
        }
        let xv = el.a * (cos(ea) - el.e)
        let yv = el.a * sqrt(1.0 - el.e * el.e) * sin(ea)
        let v = atan2(yv, xv)
        let r = sqrt(xv * xv + yv * yv)
        let helioLon = v + el.w * .pi / 180.0
        let px = r * cos(helioLon) - ex
        let py = r * sin(helioLon) - ey
        return AstronomicalCalendar.normDeg(atan2(py, px) * 180.0 / .pi)
    }

    private static func computeAscendantAndMC(jdUTC: Double, latitude: Double, longitude: Double) -> (asc: Double, mc: Double) {
        let t = (jdUTC - 2451545.0) / 36525.0
        let gmst = AstronomicalCalendar.normDeg(
            280.46061837 + 360.98564736629 * (jdUTC - 2451545.0) + 0.000387933 * t * t
        )
        let lst = AstronomicalCalendar.normDeg(gmst + longitude) * .pi / 180.0
        let eps = (23.4392911 - 0.0130042 * t) * .pi / 180.0
        let phi = max(-66.0, min(66.0, latitude)) * .pi / 180.0

        let mc = AstronomicalCalendar.normDeg(atan2(sin(lst), cos(lst) * cos(eps)) * 180.0 / .pi)
        let y = cos(lst)
        let x = -(sin(eps) * tan(phi) + cos(eps) * sin(lst))
        let asc = AstronomicalCalendar.normDeg(atan2(y, x) * 180.0 / .pi)
        return (asc, mc)
    }

    private static func computePlacidusCusps(asc: Double, mc: Double) -> [Double] {
        let ic = AstronomicalCalendar.normDeg(mc + 180)
        let dsc = AstronomicalCalendar.normDeg(asc + 180)
        func span(_ a: Double, _ b: Double) -> Double { AstronomicalCalendar.normDeg(b - a) }
        let q1 = span(mc, asc) / 3.0
        let q2 = span(asc, ic) / 3.0
        var c = [Double](repeating: 0, count: 12)
        c[0] = asc
        c[1] = AstronomicalCalendar.normDeg(asc + q2)
        c[2] = AstronomicalCalendar.normDeg(asc + 2 * q2)
        c[3] = ic
        c[9] = mc
        c[10] = AstronomicalCalendar.normDeg(mc + q1)
        c[11] = AstronomicalCalendar.normDeg(mc + 2 * q1)
        c[6] = dsc
        c[7] = AstronomicalCalendar.normDeg(c[1] + 180)
        c[8] = AstronomicalCalendar.normDeg(c[2] + 180)
        c[4] = AstronomicalCalendar.normDeg(c[10] + 180)
        c[5] = AstronomicalCalendar.normDeg(c[11] + 180)
        return c
    }

    private static func houseIndex(for lon: Double, cusps: [Double]) -> Int {
        for i in 0..<12 {
            let start = cusps[i]
            let end = cusps[(i + 1) % 12]
            if start <= end {
                if lon >= start && lon < end { return i + 1 }
            } else {
                if lon >= start || lon < end { return i + 1 }
            }
        }
        return 1
    }

    private static func computeNatalAspects(planets: [PlanetaryPlacement]) -> [AstrologicalAspect] {
        let defs: [(String, Double, Double, String)] = [
            ("Conjunction", 0, 7.0, "intense"),
            ("Opposition", 180, 7.0, "dynamic"),
            ("Square", 90, 6.5, "dynamic"),
            ("Trine", 120, 6.5, "harmonious"),
            ("Sextile", 60, 4.5, "harmonious"),
        ]
        var list: [AstrologicalAspect] = []
        let core = Array(planets.prefix(10))
        for i in 0..<core.count {
            for j in (i + 1)..<core.count {
                var diff = abs(core[i].longitude - core[j].longitude)
                if diff > 180 { diff = 360 - diff }
                for d in defs {
                    let orb = abs(diff - d.1)
                    if orb <= d.2 {
                        list.append(AstrologicalAspect(
                            bodyA: core[i].body, bodyB: core[j].body,
                            type: d.0, angle: Int(d.1),
                            orb: (orb * 10).rounded() / 10,
                            nature: d.3
                        ))
                        break
                    }
                }
            }
        }
        return list.sorted { $0.orb < $1.orb }
    }

    public static func computeLiveTransits(natalPlanets: [PlanetaryPlacement], at date: Date = Date()) -> [TransitTrigger] {
        var utcCal = Calendar(identifier: .gregorian)
        utcCal.timeZone = TimeZone(secondsFromGMT: 0)!
        let comps = utcCal.dateComponents([.year, .month, .day, .hour, .minute], from: date)
        let jdNow = AstronomicalCalendar.julianDayUTC(
            year: comps.year ?? 2026, month: comps.month ?? 12, day: comps.day ?? 6,
            hour: comps.hour ?? 12, minute: comps.minute ?? 0
        )

        let outer = ["Pluto", "Neptune", "Uranus", "Saturn", "Jupiter", "Mars"]
        let personal = natalPlanets.filter { ["Sun", "Moon", "Mercury", "Venus", "Mars"].contains($0.body) }
        let aspects: [(String, Double, Double)] = [
            ("Conjunction", 0, 3.0), ("Opposition", 180, 3.0), ("Square", 90, 2.8), ("Trine", 120, 2.8),
        ]

        var triggers: [TransitTrigger] = []
        for tBody in outer {
            let tLon = computeBodyLongitude(body: tBody, jdUTC: jdNow)
            for np in personal {
                var diff = abs(tLon - np.longitude)
                if diff > 180 { diff = 360 - diff }
                for asp in aspects {
                    let orb = abs(diff - asp.1)
                    if orb <= asp.2 {
                        triggers.append(TransitTrigger(
                            transitingBody: tBody,
                            natalBody: np.body,
                            aspect: asp.0,
                            orb: (orb * 10).rounded() / 10,
                            themeEn: "Transit \(tBody) \(asp.0.lowercased()) natal \(np.body) — structural timing catalyst.",
                            themeZh: "行運\(tBody)與本命\(np.bodyZh)成\(asp.0)相位——當下關鍵轉折觸發器。"
                        ))
                        break
                    }
                }
            }
        }
        return Array(triggers.sorted { $0.orb < $1.orb }.prefix(5))
    }
}
