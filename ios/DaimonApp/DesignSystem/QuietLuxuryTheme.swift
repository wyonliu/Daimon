import SwiftUI

public enum DaimonTheme {
    // Core Quiet-Luxury Palette: Obsidian × Champagne Gold × Xuan Paper
    public static let obsidian       = Color(red: 0.035, green: 0.035, blue: 0.043) // #09090B
    public static let obsidianCard   = Color(red: 0.067, green: 0.067, blue: 0.086) // #111116
    public static let obsidianRaised = Color(red: 0.094, green: 0.094, blue: 0.122) // #18181F

    public static let champagneGold  = Color(red: 0.788, green: 0.663, blue: 0.431) // #C9A96E
    public static let paleGold       = Color(red: 0.898, green: 0.824, blue: 0.659) // #E5D2A8
    public static let deepBronze     = Color(red: 0.604, green: 0.482, blue: 0.298) // #9A7B4C

    public static let xuanPaper      = Color(red: 0.957, green: 0.937, blue: 0.902) // #F4EFE6
    public static let mutedPaper     = Color(red: 0.769, green: 0.737, blue: 0.682) // #C4BCAE
    public static let subtleInk      = Color(red: 0.525, green: 0.498, blue: 0.455) // #867F74

    // Five-Element Muted Mineral Pigments
    public static let woodMineral    = Color(red: 0.431, green: 0.620, blue: 0.459) // #6E9E75
    public static let fireCinnabar   = Color(red: 0.788, green: 0.416, blue: 0.357) // #C96A5B
    public static let earthOchre     = Color(red: 0.725, green: 0.576, blue: 0.353) // #B9935A
    public static let metalChampagne = Color(red: 0.831, green: 0.773, blue: 0.663) // #D4C5A9
    public static let waterIndigo    = Color(red: 0.357, green: 0.518, blue: 0.694) // #5B84B1

    public static func mineralColor(for elementEn: String) -> Color {
        switch elementEn {
        case "Wood":  return woodMineral
        case "Fire":  return fireCinnabar
        case "Earth": return earthOchre
        case "Metal": return metalChampagne
        case "Water": return waterIndigo
        default:      return champagneGold
        }
    }

    public static var goldLinearGradient: LinearGradient {
        LinearGradient(
            colors: [deepBronze, champagneGold, paleGold, champagneGold],
            startPoint: .topLeading,
            endPoint: .bottomTrailing
        )
    }
}

public struct QuietLuxuryCardModifier: ViewModifier {
    public var highlighted: Bool = false

    public func body(content: Content) -> some View {
        content
            .padding(18)
            .background(
                RoundedRectangle(cornerRadius: 20, style: .continuous)
                    .fill(DaimonTheme.obsidianCard.opacity(0.92))
            )
            .overlay(
                RoundedRectangle(cornerRadius: 20, style: .continuous)
                    .strokeBorder(
                        highlighted ? DaimonTheme.champagneGold.opacity(0.48) : DaimonTheme.champagneGold.opacity(0.16),
                        lineWidth: highlighted ? 1.2 : 0.8
                    )
            )
    }
}

extension View {
    public func quietLuxuryCard(highlighted: Bool = false) -> some View {
        modifier(QuietLuxuryCardModifier(highlighted: highlighted))
    }
}
