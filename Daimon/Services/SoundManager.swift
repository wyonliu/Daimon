//
//  SoundManager.swift
//  Daimon
//
//  音效管理器 - 灵性音效系统
//

import AVFoundation
import Foundation

class SoundManager {
    static let shared = SoundManager()
    
    private var ambiencePlayer: AVAudioPlayer?
    private var feedbackPlayers: [AVAudioPlayer] = []
    private let maxFeedbackPlayers = 5
    private var currentPlayerIndex = 0
    
    // 音效强度和音调
    private var currentIntensity: Float = 0.5
    private var comboLevel: Int = 0
    
    private init() {
        setupAudio()
    }
    
    private func setupAudio() {
        do {
            try AVAudioSession.sharedInstance().setCategory(.ambient, mode: .default)
            try AVAudioSession.sharedInstance().setActive(true)
        } catch {
            print("Failed to setup audio session: \(error)")
        }
    }
    
    // 播放灵性轻击音 - 清脆干净的单音
    func playTapSound() {
        // 使用最干净清脆的系统音效
        AudioServicesPlaySystemSound(1104) // Tink - 清脆悦耳
    }
    
    // 播放暴击音效 - 水晶碎裂 + 能量爆发
    func playCriticalSound() {
        // 第一层：水晶碎裂
        AudioServicesPlaySystemSound(1521) // 更强烈的反馈
        
        // 第二层：能量波
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.08) {
            AudioServicesPlaySystemSound(1519)
        }
        
        // 第三层：余震
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.15) {
            AudioServicesPlaySystemSound(1520)
        }
    }
    
    // 播放连击音效 - 渐强的清脆音
    func playComboSound(comboCount: Int) {
        self.comboLevel = comboCount
        
        // 连击时使用更清脆的音效
        AudioServicesPlaySystemSound(1104)
    }
    
    // 播放长按连续音效 - 模拟连续点击
    func playLongPressSoundContinuous() {
        // 长按时连续播放轻击音
        AudioServicesPlaySystemSound(1104)
    }
    
    // 播放神谕出现音效
    func playOracleAppearSound() {
        // 神秘的上升音阶
        AudioServicesPlaySystemSound(1107)
        
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.1) {
            AudioServicesPlaySystemSound(1108)
        }
        
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.2) {
            AudioServicesPlaySystemSound(1109)
        }
    }
    
    // 重置连击计数
    func resetCombo() {
        comboLevel = 0
    }
}

