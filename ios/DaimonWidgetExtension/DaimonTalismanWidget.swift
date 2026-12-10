import WidgetKit
import SwiftUI
import DaimonCore

public struct DaimonTalismanEntry: TimelineEntry {
    public let date: Date
    public let snapshot: DailyWidgetSnapshot
}

public struct DaimonTalismanProvider: TimelineProvider {
    public init() {}

    public func placeholder(in context: Context) -> DaimonTalismanEntry {
        DaimonTalismanEntry(date: Date(), snapshot: fallbackSnapshot())
    }

    public func getSnapshot(in context: Context, completion: @escaping (DaimonTalismanEntry) -> Void) {
        completion(DaimonTalismanEntry(date: Date(), snapshot: loadSharedOrFallback()))
    }

    public func getTimeline(in context: Context, completion: @escaping (Timeline<DaimonTalismanEntry>) -> Void) {
        let now = Date()
        let entry = DaimonTalismanEntry(date: now, snapshot: loadSharedOrFallback(at: now))
        let nextRefresh = Calendar.current.date(byAdding: .hour, value: 2, to: now) ?? now.addingTimeInterval(7200)
        completion(Timeline(entries: [entry], policy: .after(nextRefresh)))
    }

    private func loadSharedOrFallback(at date: Date = Date()) -> DailyWidgetSnapshot {
        if let shared = UserDefaults(suiteName: DaimonReleaseInfo.appGroupIdentifier),
           let raw = shared.data(forKey: "daimon.widget.dailySnapshot"),
           let decoded = try? JSONDecoder().decode(DailyWidgetSnapshot.self, from: raw) {
            return decoded
        }
        if let raw = UserDefaults.standard.data(forKey: "daimon.widget.dailySnapshot"),
           let decoded = try? JSONDecoder().decode(DailyWidgetSnapshot.self, from: raw) {
            return decoded
        }
        return fallbackSnapshot(at: date)
    }

    private func fallbackSnapshot(at date: Date = Date()) -> DailyWidgetSnapshot {
        let defaultChart = BaZiEngine.calculate(year: 1994, month: 6, day: 15, hour: 10, minute: 30, gender: .female)
        return DaimonSynthesisEngine.buildDailyQiSnapshot(for: defaultChart, date: date, streakDays: 1)
    }
}

public struct DaimonTalismanWidgetEntryView: View {
    @Environment(\.widgetFamily) var family
    public var entry: DaimonTalismanEntry

    public init(entry: DaimonTalismanEntry) {
        self.entry = entry
    }

    public var body: some View {
        switch family {
        case .accessoryCircular:
            ZStack {
                AccessoryWidgetBackground()
                VStack(spacing: 1) {
                    Text(entry.snapshot.dayGanZhi)
                        .font(.system(size: 14, weight: .bold, design: .serif))
                    Text("\(entry.snapshot.overallScore)")
                        .font(.system(size: 11, weight: .semibold, design: .monospaced))
                }
            }

        case .accessoryRectangular:
            VStack(alignment: .leading, spacing: 2) {
                HStack(spacing: 6) {
                    Text("◈ \(entry.snapshot.dayGanZhi)")
                        .font(.system(size: 12, weight: .bold, design: .serif))
                    Text("· \(entry.snapshot.activeVowStrikeSpan ?? entry.snapshot.tenGodEn)")
                        .font(.system(size: 10, weight: .medium))
                }
                Text(entry.snapshot.activeVowWhisperZh ?? entry.snapshot.activeVowWhisperEn ?? entry.snapshot.actionAnchorEn)
                    .font(.system(size: 11))
                    .lineLimit(2)
            }

        default:
            VStack(alignment: .leading, spacing: 8) {
                HStack {
                    Text("DAIMON · \(entry.snapshot.dateISO)")
                        .font(.system(size: 9, weight: .semibold, design: .monospaced))
                        .foregroundStyle(Color(red: 0.788, green: 0.663, blue: 0.431))
                    Spacer()
                    Text("\(entry.snapshot.overallScore)")
                        .font(.system(size: 16, weight: .bold, design: .serif))
                        .foregroundStyle(Color(red: 0.898, green: 0.824, blue: 0.659))
                }

                HStack(alignment: .firstTextBaseline, spacing: 6) {
                    Text(entry.snapshot.dayGanZhi)
                        .font(.system(size: 24, weight: .bold, design: .serif))
                        .foregroundStyle(Color(red: 0.957, green: 0.937, blue: 0.902))
                    Text(entry.snapshot.tenGodZh)
                        .font(.system(size: 12))
                        .foregroundStyle(Color(red: 0.788, green: 0.663, blue: 0.431))
                }

                Text(entry.snapshot.activeVowWhisperZh ?? entry.snapshot.actionAnchorZh)
                    .font(.system(size: 11))
                    .foregroundStyle(Color(red: 0.769, green: 0.737, blue: 0.682))
                    .lineLimit(3)
            }
            .padding(14)
            .containerBackground(Color(red: 0.035, green: 0.035, blue: 0.043), for: .widget)
        }
    }
}

@main
public struct DaimonTalismanWidget: Widget {
    public let kind: String = "DaimonTalismanWidget"

    public init() {}

    public var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: DaimonTalismanProvider()) { entry in
            DaimonTalismanWidgetEntryView(entry: entry)
        }
        .configurationDisplayName("Daimon Daily Qi & Vow Talisman")
        .description("Daily stem-branch pulse, 12-shichen strike window, and your active Vow affirmation.")
        .supportedFamilies([
            .accessoryCircular,
            .accessoryRectangular,
            .systemSmall,
            .systemMedium,
        ])
    }
}
