//
//  HapticsManager.swift
//  Daimon
//
//  触觉反馈管理器 - 模拟"敲击悬浮在磁场中的重金属球"
//

import CoreHaptics
import UIKit

class HapticsManager {
    static let shared = HapticsManager()
    
    private var engine: CHHapticEngine?
    
    private init() {
        prepareHaptics()
    }
    
    func prepareHaptics() {
        guard CHHapticEngine.capabilitiesForHardware().supportsHaptics else { return }
        
        do {
            engine = try CHHapticEngine()
            try engine?.start()
            
            engine?.stoppedHandler = { reason in
                print("Haptic engine stopped: \(reason)")
            }
            
            engine?.resetHandler = { [weak self] in
                do {
                    try self?.engine?.start()
                } catch {
                    print("Failed to restart haptic engine: \(error)")
                }
            }
        } catch {
            print("Failed to create haptic engine: \(error)")
        }
    }
    
    // 轻击反馈 - 水滴涟漪般的柔和触感
    func playTapFeedback(intensity: Float = 0.5) {
        guard CHHapticEngine.capabilitiesForHardware().supportsHaptics else {
            let impact = UIImpactFeedbackGenerator(style: .light)
            impact.impactOccurred()
            return
        }
        
        var events = [CHHapticEvent]()
        
        // 柔和的初始触感
        let sharpness = CHHapticEventParameter(parameterID: .hapticSharpness, value: 0.4)
        let intensityParam = CHHapticEventParameter(parameterID: .hapticIntensity, value: intensity)
        let mainEvent = CHHapticEvent(eventType: .hapticTransient, parameters: [sharpness, intensityParam], relativeTime: 0)
        events.append(mainEvent)
        
        // 第一圈涟漪
        let ripple1 = CHHapticEvent(eventType: .hapticTransient, parameters: [
            CHHapticEventParameter(parameterID: .hapticSharpness, value: 0.25),
            CHHapticEventParameter(parameterID: .hapticIntensity, value: intensity * 0.4)
        ], relativeTime: 0.04)
        events.append(ripple1)
        
        // 第二圈涟漪
        let ripple2 = CHHapticEvent(eventType: .hapticTransient, parameters: [
            CHHapticEventParameter(parameterID: .hapticSharpness, value: 0.15),
            CHHapticEventParameter(parameterID: .hapticIntensity, value: intensity * 0.2)
        ], relativeTime: 0.08)
        events.append(ripple2)
        
        playPattern(events: events)
    }
    
    // 连击反馈 - 能量涌动
    func playComboFeedback(comboLevel: Int = 1) {
        guard CHHapticEngine.capabilitiesForHardware().supportsHaptics else {
            let impact = UIImpactFeedbackGenerator(style: .medium)
            impact.impactOccurred()
            return
        }
        
        var events = [CHHapticEvent]()
        
        // 根据连击等级调整强度
        let baseIntensity = min(0.5 + Float(comboLevel) * 0.05, 0.9)
        
        // 主波
        let mainPulse = CHHapticEvent(eventType: .hapticTransient, parameters: [
            CHHapticEventParameter(parameterID: .hapticIntensity, value: baseIntensity),
            CHHapticEventParameter(parameterID: .hapticSharpness, value: 0.6)
        ], relativeTime: 0)
        events.append(mainPulse)
        
        // 能量波纹 - 3层递减
        for i in 1...3 {
            let delay = TimeInterval(i) * 0.04
            let decayIntensity = baseIntensity * (1.0 - Float(i) * 0.25)
            let pulse = CHHapticEvent(eventType: .hapticTransient, parameters: [
                CHHapticEventParameter(parameterID: .hapticIntensity, value: decayIntensity),
                CHHapticEventParameter(parameterID: .hapticSharpness, value: 0.4)
            ], relativeTime: delay)
            events.append(pulse)
        }
        
        // 高连击时添加持续震动
        if comboLevel > 5 {
            let continuous = CHHapticEvent(eventType: .hapticContinuous, parameters: [
                CHHapticEventParameter(parameterID: .hapticIntensity, value: 0.3),
                CHHapticEventParameter(parameterID: .hapticSharpness, value: 0.3)
            ], relativeTime: 0.12, duration: 0.15)
            events.append(continuous)
        }
        
        playPattern(events: events)
    }
    
    // 暴击反馈 - 极强震动
    func playCriticalFeedback() {
        guard CHHapticEngine.capabilitiesForHardware().supportsHaptics else {
            let impact = UIImpactFeedbackGenerator(style: .heavy)
            impact.impactOccurred(intensity: 1.0)
            return
        }
        
        var events = [CHHapticEvent]()
        
        // 超强冲击
        let sharpness = CHHapticEventParameter(parameterID: .hapticSharpness, value: 1.0)
        let intensity = CHHapticEventParameter(parameterID: .hapticIntensity, value: 1.0)
        let mainEvent = CHHapticEvent(eventType: .hapticTransient, parameters: [sharpness, intensity], relativeTime: 0)
        events.append(mainEvent)
        
        // 持续震动
        let continuousSharpness = CHHapticEventParameter(parameterID: .hapticSharpness, value: 0.8)
        let continuousIntensity = CHHapticEventParameter(parameterID: .hapticIntensity, value: 0.9)
        let continuousEvent = CHHapticEvent(eventType: .hapticContinuous, parameters: [continuousSharpness, continuousIntensity], relativeTime: 0.05, duration: 0.15)
        events.append(continuousEvent)
        
        playPattern(events: events)
    }
    
    // 长按反馈 - 深度冥想脉冲
    func playLongPressFeedback() {
        guard CHHapticEngine.capabilitiesForHardware().supportsHaptics else {
            let impact = UIImpactFeedbackGenerator(style: .medium)
            impact.impactOccurred()
            return
        }
        
        var events = [CHHapticEvent]()
        
        // 起始触感
        let start = CHHapticEvent(eventType: .hapticTransient, parameters: [
            CHHapticEventParameter(parameterID: .hapticIntensity, value: 0.6),
            CHHapticEventParameter(parameterID: .hapticSharpness, value: 0.3)
        ], relativeTime: 0)
        events.append(start)
        
        // 深层持续震动 - 像心跳般的节奏
        let continuous = CHHapticEvent(eventType: .hapticContinuous, parameters: [
            CHHapticEventParameter(parameterID: .hapticIntensity, value: 0.5),
            CHHapticEventParameter(parameterID: .hapticSharpness, value: 0.2)
        ], relativeTime: 0.05, duration: 0.8)
        events.append(continuous)
        
        // 脉冲叠加 - 3次心跳
        for i in 0..<3 {
            let pulse = CHHapticEvent(eventType: .hapticTransient, parameters: [
                CHHapticEventParameter(parameterID: .hapticIntensity, value: 0.4),
                CHHapticEventParameter(parameterID: .hapticSharpness, value: 0.2)
            ], relativeTime: 0.1 + TimeInterval(i) * 0.25)
            events.append(pulse)
        }
        
        playPattern(events: events)
    }
    
    private func playPattern(events: [CHHapticEvent]) {
        do {
            let pattern = try CHHapticPattern(events: events, parameters: [])
            let player = try engine?.makePlayer(with: pattern)
            try player?.start(atTime: 0)
        } catch {
            print("Failed to play haptic pattern: \(error)")
        }
    }
}

