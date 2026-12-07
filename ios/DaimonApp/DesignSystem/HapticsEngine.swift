import Foundation
#if canImport(UIKit)
import UIKit
#endif
#if canImport(CoreHaptics)
import CoreHaptics
#endif

@MainActor
public final class DaimonHaptics {
    public static let shared = DaimonHaptics()

    #if canImport(CoreHaptics)
    private var engine: CHHapticEngine?
    #endif

    private init() {
        prepareEngine()
    }

    private func prepareEngine() {
        #if canImport(CoreHaptics)
        guard CHHapticEngine.capabilitiesForHardware().supportsHaptics else { return }
        do {
            engine = try CHHapticEngine()
            try engine?.start()
        } catch {
            engine = nil
        }
        #endif
    }

    /// Subtle silk tick when scrubbing across 80-year annual nodes or 12-shichen bars.
    public func timelineTick() {
        #if canImport(UIKit)
        let generator = UISelectionFeedbackGenerator()
        generator.selectionChanged()
        #endif
    }

    /// Crisp metallic lock when Period-9 live compass aligns with a Prime Auspicious sector.
    public func compassPrimeLock() {
        #if canImport(UIKit)
        let generator = UIImpactFeedbackGenerator(style: .rigid)
        generator.impactOccurred(intensity: 0.85)
        #endif
    }

    /// Warm double-pulse confirmation for Awakening Ceremony & Daily Resonance Check-In.
    public func sanctuarySealConfirmed() {
        #if canImport(CoreHaptics)
        if let engine, CHHapticEngine.capabilitiesForHardware().supportsHaptics {
            let first = CHHapticEvent(
                eventType: .hapticTransient,
                parameters: [
                    CHHapticEventParameter(parameterID: .hapticIntensity, value: 0.65),
                    CHHapticEventParameter(parameterID: .hapticSharpness, value: 0.45),
                ],
                relativeTime: 0
            )
            let second = CHHapticEvent(
                eventType: .hapticTransient,
                parameters: [
                    CHHapticEventParameter(parameterID: .hapticIntensity, value: 0.9),
                    CHHapticEventParameter(parameterID: .hapticSharpness, value: 0.7),
                ],
                relativeTime: 0.11
            )
            if let pattern = try? CHHapticPattern(events: [first, second], parameters: []),
               let player = try? engine.makePlayer(with: pattern) {
                try? player.start(atTime: 0)
                return
            }
        }
        #endif
        #if canImport(UIKit)
        UINotificationFeedbackGenerator().notificationOccurred(.success)
        #endif
    }
}
