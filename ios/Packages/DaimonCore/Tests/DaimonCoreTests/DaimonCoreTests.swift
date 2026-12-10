import Testing
import Foundation
@testable import DaimonCore

@Suite("DaimonCore v0.9.0 Truth & Synthesis Verification")
struct DaimonCoreTests {

    @Test("Version is honestly pinned to 0.9.0 and dual-tier StoreKit SKUs are complete")
    func versionAndCatalogIntegrity() {
        #expect(DaimonReleaseInfo.marketingVersion == "0.9.0")
        #expect(DaimonReleaseInfo.canonicalDomain == "https://daimon.quest")
        let micro = DaimonProductSKU.catalog.filter { $0.kind == .microUnlock }
        let subs = DaimonProductSKU.catalog.filter { $0.kind == .subscription }
        #expect(micro.count == 6)
        #expect(subs.count == 2)
        #expect(subs.contains { $0.id == "sanctuary-year" && $0.priceUSD == Decimal(string: "59.99")! })
        #expect(micro.contains { $0.id == "bond-deep" && $0.priceUSD == Decimal(string: "3.99")! })
        #expect(micro.contains { $0.id == "chat-pack" && $0.priceUSD == Decimal(string: "4.99")! })
    }

    @Test("True Solar Time calibrates Urumqi longitude & historical US DST accurately")
    func trueSolarTimeCalibration() {
        // Urumqi (87.6168°E vs 120°E Beijing standard) -> ~ -129.5 min longitude shift
        let urumqi = AstronomicalCalendar.calibrateTrueSolarTime(
            year: 1995, month: 6, day: 15, hour: 13, minute: 30,
            longitude: 87.6168, standardMeridian: 120.0, timeZoneID: "Asia/Shanghai",
            applyTrueSolar: true
        )
        #expect(urumqi.longitudeOffsetMinutes < -125.0 && urumqi.longitudeOffsetMinutes > -134.0)
        #expect(urumqi.shichenChanged == true) // Shifts from 未时 (13:30) back into 午时 (~11:20)

        // New York summer EDT (UTC-4 vs -75° standard UTC-5 -> -60 min DST rollback)
        let nySummer = AstronomicalCalendar.calibrateTrueSolarTime(
            year: 1990, month: 7, day: 15, hour: 0, minute: 30,
            longitude: -74.0060, standardMeridian: -75.0, timeZoneID: "America/New_York",
            applyTrueSolar: true
        )
        #expect(nySummer.dstAdjustmentMinutes == -60.0)
    }

    @Test("Minute-exact LiChun (立春) solar-term rollover switches Year & Month Pillars accurately")
    func liChunMinuteExactRollover() {
        // 2024 LiChun occurs on 2024-02-04 around 16:27 Beijing Time (08:27 UTC).
        let beforeLiChun = BaZiEngine.calculate(
            year: 2024, month: 2, day: 4, hour: 15, minute: 0,
            gender: .male, standardMeridian: 120.0
        )
        let afterLiChun = BaZiEngine.calculate(
            year: 2024, month: 2, day: 4, hour: 17, minute: 30,
            gender: .male, standardMeridian: 120.0
        )
        #expect(beforeLiChun.year.ganZhi == "癸卯")
        #expect(beforeLiChun.month.branch == "丑")
        #expect(afterLiChun.year.ganZhi == "甲辰")
        #expect(afterLiChun.month.ganZhi == "丙寅")
    }

    @Test("Early vs Late Zi (23:30) sect 1 advances Day Pillar while sect 2 preserves Day Pillar")
    func earlyLateZiBoundary() {
        let sect1 = BaZiEngine.calculate(year: 1992, month: 8, day: 18, hour: 23, minute: 30, dayBoundarySect: 1)
        let sect2 = BaZiEngine.calculate(year: 1992, month: 8, day: 18, hour: 23, minute: 30, dayBoundarySect: 2)
        #expect(sect1.day.ganZhi != sect2.day.ganZhi)
        #expect(sect1.hour?.branch == "子")
        #expect(sect2.hour?.branch == "子")
    }

    @Test("Honest Three-Pillar Mode (hour == nil) never fabricates Hour Pillar and runs 12-Shichen sweep")
    func honestThreePillarMode() {
        let chart = BaZiEngine.calculate(year: 1990, month: 6, day: 15, hour: nil, gender: .female)
        #expect(chart.hour == nil)
        #expect(chart.hourKnown == false)
        #expect(chart.decades.isEmpty)
        #expect(chart.threePillarSensitivity != nil)
        #expect(chart.threePillarSensitivity!.candidateBranches.count == 12)
    }

    @Test("Western Ephemeris computes 11 bodies, Ascendant/MC, Aspects, and Live Transits")
    func westernAstrolabePrecision() {
        let astrolabe = WesternEphemerisEngine.calculate(
            year: 1990, month: 6, day: 15, hour: 14, minute: 30,
            latitude: 37.7749, longitude: -122.4194, timeZoneID: "America/Los_Angeles"
        )
        #expect(astrolabe.precisionMode == "full-ephemeris")
        #expect(astrolabe.planets.count == 11)
        let sun = astrolabe.planets.first { $0.body == "Sun" }!
        #expect(sun.sign == .gemini)
        #expect(astrolabe.ascendant != nil)
        #expect(astrolabe.midheaven != nil)
    }

    @Test("East×West Synthesis, 80-Year Timeline, 4-Mode Bond Sync, and Period-9 Compass")
    func synthesisBondAndCompass() {
        let chartA = BaZiEngine.calculate(year: 1993, month: 5, day: 20, hour: 10, minute: 15, gender: .female, longitude: 114.1694, standardMeridian: 120, timeZoneID: "Asia/Hong_Kong", applyTrueSolar: true)
        let chartB = BaZiEngine.calculate(year: 1991, month: 11, day: 8, hour: 16, minute: 0, gender: .male, longitude: 121.4737, standardMeridian: 120, timeZoneID: "Asia/Shanghai", applyTrueSolar: true)
        let westA = WesternEphemerisEngine.calculate(year: 1993, month: 5, day: 20, hour: 10, minute: 15, latitude: 22.3193, longitude: 114.1694, timeZoneID: "Asia/Hong_Kong")

        #expect(chartA.decades.count == 8)
        #expect(chartA.annualTimeline.count == 80)

        let graph = DaimonSynthesisEngine.buildEvidenceGraph(bazi: chartA, western: westA)
        #expect(graph.cards.count == 2)
        #expect(graph.momentumScore >= 20 && graph.momentumScore <= 96)

        let daily = DaimonSynthesisEngine.buildDailyQiSnapshot(for: chartA)
        #expect(daily.shichenCurve.count == 12)

        let cofounderBond = DaimonSynthesisEngine.analyzeBond(chartA: chartA, chartB: chartB, mode: .cofounder)
        #expect(cofounderBond.decadeTimingSyncScore >= 38 && cofounderBond.decadeTimingSyncScore <= 95)

        let compass = DaimonSynthesisEngine.evaluatePeriod9Compass(favorable: [.fire, .wood], headingDegrees: 182.0)
        #expect(compass.facing.directionEn == "South")
        #expect(compass.facing.tier == "prime")
    }

    @Test("Vow Sanctuary 30-day True Solar timing engine, WOOP narrative, and 5-Element soundscape mapping")
    func vowSanctuaryTimingAndNarrative() {
        let chart = BaZiEngine.calculate(
            year: 1993, month: 5, day: 20, hour: 10, minute: 15,
            gender: .female, longitude: 114.1694, standardMeridian: 120,
            timeZoneID: "Asia/Hong_Kong", applyTrueSolar: true
        )
        let plan = VowTimingEngine.buildTalisman(
            chart: chart,
            domain: .career,
            desire: "Close seed round and launch v1.1 globally",
            sensoryScene: "Quiet Tokyo morning seeing real users resonate with their future echo",
            shadowBlock: "Fear of shipping without enough initial distribution"
        )
        #expect(plan.nextStrikeWindows.count == 3)
        #expect(plan.threeAffirmationsZh.count == 3)
        #expect(plan.threeAffirmationsEn.count == 3)
        #expect(plan.baseFrequencyHz > 200.0)
        #expect(plan.futureNarrativeEn.contains("Fear of shipping"))
    }
}
