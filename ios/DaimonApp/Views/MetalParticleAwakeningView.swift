import SwiftUI
import DaimonCore

public struct UserBirthProfile: Codable, Equatable, Sendable {
    public var name: String
    public var year: Int
    public var month: Int
    public var day: Int
    public var hour: Int?
    public var minute: Int
    public var gender: BaZiEngine.Gender
    public var city: BirthCity?

    public init(
        name: String = "Seeker",
        year: Int = 1994,
        month: Int = 6,
        day: Int = 15,
        hour: Int? = 10,
        minute: Int = 30,
        gender: BaZiEngine.Gender = .female,
        city: BirthCity? = BirthCity.catalog.first { $0.id == "san_francisco" }
    ) {
        self.name = name
        self.year = year
        self.month = month
        self.day = day
        self.hour = hour
        self.minute = minute
        self.gender = gender
        self.city = city
    }
}

/// 60fps GPU-accelerated Five-Element Particle Vortex rendered via SwiftUI `TimelineView(.animation)` + `Canvas`.
public struct ElementalParticleVortexView: View {
    public let element: DaimonElement
    public var intensity: Double = 1.0

    public init(element: DaimonElement = .metal, intensity: Double = 1.0) {
        self.element = element
        self.intensity = intensity
    }

    public var body: some View {
        TimelineView(.animation) { timeline in
            Canvas { context, size in
                let t = timeline.date.timeIntervalSinceReferenceDate
                let center = CGPoint(x: size.width / 2, y: size.height * 0.42)
                let baseColor = DaimonTheme.mineralColor(for: element.en)

                // Soft astrolabe concentric rings
                for ring in 1...3 {
                    let r = CGFloat(ring) * min(size.width, size.height) * 0.14
                    var circle = Path()
                    circle.addEllipse(in: CGRect(x: center.x - r, y: center.y - r, width: r * 2, height: r * 2))
                    context.stroke(
                        circle,
                        with: .color(DaimonTheme.champagneGold.opacity(0.08 / Double(ring))),
                        lineWidth: 0.7
                    )
                }

                // 72 orbital mineral motes
                let count = 72
                for i in 0..<count {
                    let seed = Double(i) * 1.61803398875
                    let baseRadius = (24.0 + Double(i % 24) * 8.5) * intensity
                    let speed = 0.22 + Double(i % 7) * 0.045
                    let angle = seed * .pi * 2.0 + t * speed * (i.isMultiple(of: 2) ? 1.0 : -0.75)
                    let wobble = sin(t * 1.3 + seed) * 9.0
                    let r = baseRadius + wobble

                    let px = center.x + CGFloat(cos(angle) * r)
                    let py = center.y + CGFloat(sin(angle) * r * 0.84)
                    let radius = CGFloat(1.1 + Double(i % 4) * 0.65)
                    let alpha = 0.22 + 0.48 * (0.5 + 0.5 * sin(t * 1.9 + seed))

                    let dotRect = CGRect(x: px - radius, y: py - radius, width: radius * 2, height: radius * 2)
                    context.fill(
                        Path(ellipseIn: dotRect),
                        with: .color((i % 3 == 0 ? DaimonTheme.champagneGold : baseColor).opacity(alpha))
                    )
                }
            }
        }
        .allowsHitTesting(false)
    }
}

/// Threshold Calibration & Guardian Awakening Ceremony (Layer 1).
public struct ThresholdAwakeningFlowView: View {
    @Binding public var isZh: Bool
    public var onComplete: (UserBirthProfile) -> Void

    @State private var step: Int = 0
    @State private var name: String = ""
    @State private var birthDate: Date = {
        var comps = DateComponents()
        comps.year = 1995; comps.month = 6; comps.day = 15; comps.hour = 10; comps.minute = 30
        return Calendar.current.date(from: comps) ?? Date()
    }()
    @State private var hourUnknown: Bool = false
    @State private var gender: BaZiEngine.Gender = .female
    @State private var cityQuery: String = "San Francisco"
    @State private var selectedCity: BirthCity? = BirthCity.catalog.first { $0.id == "san_francisco" }
    @State private var previewChart: BaZiChart?

    public init(isZh: Binding<Bool>, onComplete: @escaping (UserBirthProfile) -> Void) {
        self._isZh = isZh
        self.onComplete = onComplete
    }

    private var dateParts: (y: Int, m: Int, d: Int, h: Int, min: Int) {
        let c = Calendar.current.dateComponents([.year, .month, .day, .hour, .minute], from: birthDate)
        return (c.year ?? 1995, c.month ?? 6, c.day ?? 15, c.hour ?? 10, c.minute ?? 30)
    }

    private var liveSolarPreview: TrueSolarCalibration? {
        guard !hourUnknown, let city = selectedCity else { return nil }
        let p = dateParts
        return AstronomicalCalendar.calibrateTrueSolarTime(
            year: p.y, month: p.m, day: p.d, hour: p.h, minute: p.min,
            longitude: city.longitude, standardMeridian: city.standardMeridian,
            timeZoneID: city.timeZoneID, applyTrueSolar: true
        )
    }

    public var body: some View {
        ZStack {
            DaimonTheme.obsidian.ignoresSafeArea()
            ElementalParticleVortexView(
                element: previewChart?.day.stemElement ?? .metal,
                intensity: step == 2 ? 1.35 : 0.9
            )

            VStack(spacing: 22) {
                HStack {
                    Text("DAIMON · v\(DaimonReleaseInfo.marketingVersion)")
                        .font(.system(size: 11, weight: .medium, design: .monospaced))
                        .tracking(2.2)
                        .foregroundStyle(DaimonTheme.champagneGold.opacity(0.85))
                    Spacer()
                    Button(isZh ? "EN" : "繁中") {
                        isZh.toggle()
                        DaimonHaptics.shared.timelineTick()
                    }
                    .font(.system(size: 12, weight: .medium))
                    .foregroundStyle(DaimonTheme.xuanPaper)
                    .padding(.horizontal, 12)
                    .padding(.vertical, 5)
                    .background(Capsule().strokeBorder(DaimonTheme.champagneGold.opacity(0.35)))
                }
                .padding(.horizontal, 22)
                .padding(.top, 12)

                if step == 0 {
                    Spacer()
                    VStack(spacing: 16) {
                        Text(isZh ? "西盤解構你是誰\n東盤鎖定何時進退" : "Western charts tell you WHO you are.\nEastern Pillars tell you WHEN to move.")
                            .font(.system(size: 28, weight: .semibold, design: .serif))
                            .multilineTextAlignment(.center)
                            .foregroundStyle(DaimonTheme.xuanPaper)
                            .lineSpacing(6)

                        Text(isZh
                             ? "經緯度真太陽時 × 節氣分級排盤 × 十星黃道星曆\n零幻覺確定性底座，絕不偽造未知時辰。"
                             : "True Solar Time · Minute-Exact Solar Terms · Meeus Ephemeris\nZero hallucinated pillars. Honest 3-pillar mode when birth hour is unknown.")
                            .font(.system(size: 13))
                            .multilineTextAlignment(.center)
                            .foregroundStyle(DaimonTheme.mutedPaper)
                            .lineSpacing(4)
                            .padding(.horizontal, 18)
                    }
                    Spacer()
                    Button {
                        DaimonHaptics.shared.timelineTick()
                        withAnimation(.easeInOut(duration: 0.35)) { step = 1 }
                    } label: {
                        Text(isZh ? "步入時空校準儀式" : "Begin Coordinate Calibration")
                            .font(.system(size: 15, weight: .semibold))
                            .foregroundStyle(DaimonTheme.obsidian)
                            .frame(maxWidth: .infinity)
                            .padding(.vertical, 16)
                            .background(DaimonTheme.goldLinearGradient)
                            .clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
                    }
                    .padding(.horizontal, 24)
                    .padding(.bottom, 28)

                } else if step == 1 {
                    ScrollView {
                        VStack(alignment: .leading, spacing: 16) {
                            Text(isZh ? "校準出生時空座標" : "Calibrate Birth Coordinates")
                                .font(.system(size: 22, weight: .semibold, design: .serif))
                                .foregroundStyle(DaimonTheme.xuanPaper)

                            TextField(isZh ? "你的稱呼（選填）" : "Your Name (Optional)", text: $name)
                                .textFieldStyle(.plain)
                                .padding(12)
                                .background(RoundedRectangle(cornerRadius: 12).fill(DaimonTheme.obsidianRaised))
                                .foregroundStyle(DaimonTheme.xuanPaper)

                            Picker("Gender", selection: $gender) {
                                Text(isZh ? "女 · 坤造" : "Female").tag(BaZiEngine.Gender.female)
                                Text(isZh ? "男 · 乾造" : "Male").tag(BaZiEngine.Gender.male)
                            }
                            .pickerStyle(.segmented)

                            DatePicker(
                                isZh ? "出生日期" : "Birth Date",
                                selection: $birthDate,
                                displayedComponents: hourUnknown ? [.date] : [.date, .hourAndMinute]
                            )
                            .colorScheme(.dark)
                            .tint(DaimonTheme.champagneGold)

                            Toggle(isOn: $hourUnknown) {
                                VStack(alignment: .leading, spacing: 2) {
                                    Text(isZh ? "不確定精確出生時辰（開啟誠實三柱模式）" : "Birth Hour Unknown (Honest 3-Pillar Mode)")
                                        .font(.system(size: 13, weight: .medium))
                                        .foregroundStyle(DaimonTheme.xuanPaper)
                                    Text(isZh ? "絕不粗暴默認中午 12:00 偽造時柱" : "Never fabricates a fake 12:00 noon Hour Pillar")
                                        .font(.system(size: 11))
                                        .foregroundStyle(DaimonTheme.subtleInk)
                                }
                            }
                            .tint(DaimonTheme.champagneGold)

                            if !hourUnknown {
                                VStack(alignment: .leading, spacing: 8) {
                                    Text(isZh ? "出生城市（自動換算經度均時差與歷史夏令時）" : "Birth City (Live True Solar & Historical DST)")
                                        .font(.system(size: 12, weight: .medium))
                                        .foregroundStyle(DaimonTheme.champagneGold)

                                    TextField("Search city…", text: $cityQuery)
                                        .textFieldStyle(.plain)
                                        .padding(11)
                                        .background(RoundedRectangle(cornerRadius: 12).fill(DaimonTheme.obsidianRaised))
                                        .foregroundStyle(DaimonTheme.xuanPaper)

                                    ScrollView(.horizontal, showsIndicators: false) {
                                        HStack(spacing: 8) {
                                            ForEach(BirthCity.search(cityQuery)) { city in
                                                Button {
                                                    selectedCity = city
                                                    cityQuery = isZh ? city.nameZh : city.nameEn
                                                    DaimonHaptics.shared.timelineTick()
                                                } label: {
                                                    Text(isZh ? "\(city.nameZh) · \(city.country)" : "\(city.nameEn), \(city.country)")
                                                        .font(.system(size: 12))
                                                        .padding(.horizontal, 10)
                                                        .padding(.vertical, 6)
                                                        .background(
                                                            Capsule().fill(selectedCity?.id == city.id ? DaimonTheme.champagneGold.opacity(0.22) : DaimonTheme.obsidianRaised)
                                                        )
                                                        .foregroundStyle(selectedCity?.id == city.id ? DaimonTheme.paleGold : DaimonTheme.mutedPaper)
                                                }
                                            }
                                        }
                                    }

                                    if let preview = liveSolarPreview, let city = selectedCity {
                                        VStack(alignment: .leading, spacing: 4) {
                                            HStack {
                                                Text(isZh ? "真太陽時修正偏移" : "True Solar Offset")
                                                    .font(.system(size: 11, weight: .semibold))
                                                    .foregroundStyle(DaimonTheme.champagneGold)
                                                Spacer()
                                                Text(String(format: "%+.1f min", preview.totalOffsetMinutes))
                                                    .font(.system(size: 12, weight: .bold, design: .monospaced))
                                                    .foregroundStyle(DaimonTheme.paleGold)
                                            }
                                            Text(String(
                                                format: "Lon %.2f° (%+.1fm) · EoT %+.1fm · DST %+.0fm → %02d:%02d",
                                                city.longitude, preview.longitudeOffsetMinutes,
                                                preview.equationOfTimeMinutes, preview.dstAdjustmentMinutes,
                                                preview.adjustedHour, preview.adjustedMinute
                                            ))
                                            .font(.system(size: 10, design: .monospaced))
                                            .foregroundStyle(DaimonTheme.mutedPaper)
                                        }
                                        .padding(12)
                                        .background(RoundedRectangle(cornerRadius: 12).fill(DaimonTheme.champagneGold.opacity(0.08)))
                                    }
                                }
                            }
                        }
                        .quietLuxuryCard()
                        .padding(.horizontal, 20)
                    }

                    Button {
                        let p = dateParts
                        let chart = BaZiEngine.calculate(
                            year: p.y, month: p.m, day: p.d,
                            hour: hourUnknown ? nil : p.h,
                            minute: p.min,
                            gender: gender,
                            longitude: selectedCity?.longitude,
                            standardMeridian: selectedCity?.standardMeridian ?? 120.0,
                            timeZoneID: selectedCity?.timeZoneID,
                            applyTrueSolar: !hourUnknown && selectedCity != nil
                        )
                        previewChart = chart
                        DaimonHaptics.shared.sanctuarySealConfirmed()
                        withAnimation(.easeInOut(duration: 0.45)) { step = 2 }
                    } label: {
                        Text(isZh ? "喚醒本命守護靈稜鏡" : "Awaken Natal Guardian Prism")
                            .font(.system(size: 15, weight: .semibold))
                            .foregroundStyle(DaimonTheme.obsidian)
                            .frame(maxWidth: .infinity)
                            .padding(.vertical, 15)
                            .background(DaimonTheme.goldLinearGradient)
                            .clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
                    }
                    .padding(.horizontal, 20)
                    .padding(.bottom, 22)

                } else if let chart = previewChart {
                    Spacer()
                    VStack(spacing: 16) {
                        Text(isZh ? chart.guardianTitleZh : chart.guardianTitleEn)
                            .font(.system(size: 13, weight: .semibold, design: .monospaced))
                            .tracking(1.8)
                            .foregroundStyle(DaimonTheme.champagneGold)

                        Text(chart.day.stem)
                            .font(.system(size: 64, weight: .bold, design: .serif))
                            .foregroundStyle(DaimonTheme.mineralColor(for: chart.day.stemElement.en))

                        VStack(alignment: .leading, spacing: 12) {
                            VStack(alignment: .leading, spacing: 4) {
                                Text(isZh ? "白晝氣場 · DAYLIGHT AURA" : "DAYLIGHT AURA")
                                    .font(.system(size: 10, weight: .semibold))
                                    .tracking(1.6)
                                    .foregroundStyle(DaimonTheme.champagneGold)
                                Text(isZh ? chart.daylightAuraZh : chart.daylightAuraEn)
                                    .font(.system(size: 13))
                                    .foregroundStyle(DaimonTheme.xuanPaper)
                            }
                            Divider().overlay(DaimonTheme.champagneGold.opacity(0.2))
                            VStack(alignment: .leading, spacing: 4) {
                                Text(isZh ? "凌晨兩點暗面 · 2 AM INNER TRUTH" : "2 AM SHADOW")
                                    .font(.system(size: 10, weight: .semibold))
                                    .tracking(1.6)
                                    .foregroundStyle(DaimonTheme.paleGold)
                                Text(isZh ? chart.midnightShadowZh : chart.midnightShadowEn)
                                    .font(.system(size: 13))
                                    .foregroundStyle(DaimonTheme.mutedPaper)
                            }
                        }
                        .quietLuxuryCard(highlighted: true)
                        .padding(.horizontal, 22)
                    }
                    Spacer()
                    Button {
                        let p = dateParts
                        let profile = UserBirthProfile(
                            name: name.isEmpty ? (isZh ? "求問者" : "Seeker") : name,
                            year: p.y, month: p.m, day: p.d,
                            hour: hourUnknown ? nil : p.h,
                            minute: p.min,
                            gender: gender,
                            city: hourUnknown ? nil : selectedCity
                        )
                        DaimonHaptics.shared.sanctuarySealConfirmed()
                        onComplete(profile)
                    } label: {
                        Text(isZh ? "進入本命聖殿與十年時間軸" : "Enter Daimon Sanctuary")
                            .font(.system(size: 15, weight: .semibold))
                            .foregroundStyle(DaimonTheme.obsidian)
                            .frame(maxWidth: .infinity)
                            .padding(.vertical, 16)
                            .background(DaimonTheme.goldLinearGradient)
                            .clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
                    }
                    .padding(.horizontal, 24)
                    .padding(.bottom, 28)
                }
            }
        }
    }
}
