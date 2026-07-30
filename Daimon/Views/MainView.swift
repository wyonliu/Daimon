//
//  MainView.swift
//  Daimon
//
//  主界面 - 量子光核交互
//

import SwiftUI
import Combine

struct MainView: View {
    @StateObject private var manaStore = ManaStore()
    @State private var breathingPhase: Double = 0
    @State private var energyLevel: Double = 0.0
    @State private var coreScale: CGFloat = 1.0
    @State private var particles: [CoreParticle] = []
    @State private var energyStreams: [EnergyStreamData] = []
    @State private var manaStreams: [ManaStreamData] = []
    @State private var showOracle = false
    @State private var comboCount = 0
    @State private var lastTapTime = Date()
    @State private var longPressWorkItem: DispatchWorkItem?
    @State private var isLongPressActive = false
    
    let timer = Timer.publish(every: 0.016, on: .main, in: .common).autoconnect()
    
    var body: some View {
        GeometryReader { geometry in
            ZStack {
                Color.black.ignoresSafeArea()
                
                // 量子光核
                FluctlightCore(
                    breathingPhase: $breathingPhase,
                    energyLevel: $energyLevel,
                    particles: particles
                )
                .scaleEffect(coreScale)
                
                // 能量流线（触点到光核）
                ForEach(energyStreams) { streamData in
                    EnergyStreamView(
                        startPosition: streamData.startPosition,
                        endPosition: streamData.endPosition,
                        onComplete: {
                            removeEnergyStream(streamData)
                        }
                    )
                }
                
                // MANA流线（光核到计数器）
                ForEach(manaStreams) { streamData in
                    ManaToCounterStreamView(
                        startPosition: streamData.startPosition,
                        endPosition: streamData.endPosition
                    )
                    .onAppear {
                        DispatchQueue.main.asyncAfter(deadline: .now() + 0.4) {
                            manaStreams.removeAll { $0.id == streamData.id }
                        }
                    }
                }
                
                // MANA计数器
                VStack {
                    ManaCounterView(mana: $manaStore.mana)
                        .padding(.top, 60)
                    
                    Spacer()
                }
                
                // 神谕界面
                if showOracle {
                    OracleView(isPresented: $showOracle, manaStore: manaStore)
                        .transition(.opacity)
                }
            }
            .gesture(
                DragGesture(minimumDistance: 0)
                    .onChanged { value in
                        // 第一次触摸
                        if longPressWorkItem == nil {
                            // 记录时间
                            lastTapTime = Date()
                            
                            // 创建长按任务（0.3秒后触发）
                            let workItem = DispatchWorkItem { [self] in
                                if !self.isLongPressActive {
                                    self.startLongPress(at: value.location, in: geometry)
                                }
                            }
                            longPressWorkItem = workItem
                            DispatchQueue.main.asyncAfter(deadline: .now() + 0.3, execute: workItem)
                        }
                    }
                    .onEnded { value in
                        let duration = Date().timeIntervalSince(lastTapTime)
                        
                        // 取消长按任务
                        longPressWorkItem?.cancel()
                        longPressWorkItem = nil
                        
                        // 如果正在长按，停止它
                        if isLongPressActive {
                            stopLongPress()
                        } else if duration < 0.3 {
                            // 短按，处理为轻击
                            handleTap(at: value.location, in: geometry)
                        }
                    }
            )
            .onReceive(timer) { _ in
                updateBreathing()
                updateEnergyLevel()
            }
        }
        .onAppear {
            initializeParticles()
        }
    }
    
    private func handleTap(at location: CGPoint, in geometry: GeometryProxy) {
        let now = Date()
        let timeSinceLastTap = now.timeIntervalSince(lastTapTime)
        lastTapTime = now
        
        // 连击检测
        if timeSinceLastTap < 0.3 {
            comboCount += 1
        } else {
            comboCount = 0
        }
        
        // 暴击判定 (1%概率)
        let isCritical = Int.random(in: 1...100) == 1
        
        if isCritical {
            handleCritical(at: location, in: geometry)
        } else if comboCount > 5 {
            handleCombo(at: location, in: geometry)
        } else {
            handleNormalTap(at: location, in: geometry)
        }
    }
    
    private func handleNormalTap(at location: CGPoint, in geometry: GeometryProxy) {
        // 音效 - 即时清脆 🔊
        SoundManager.shared.playTapSound()
        
        // 触觉反馈 - 即时 📳
        HapticsManager.shared.playTapFeedback()
        
        // 光核收缩动画 - 快速响应
        withAnimation(.spring(response: 0.3, dampingFraction: 0.6)) {
            coreScale = 0.92
            energyLevel = min(energyLevel + 0.05, 1.0)
        }
        
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.15) {
            withAnimation(.spring(response: 0.4, dampingFraction: 0.7)) {
                coreScale = 1.0
            }
        }
        
        // 生成能量流线
        createEnergyStream(from: location, to: geometry.size, manaAmount: 1)
    }
    
    private func handleCombo(at location: CGPoint, in geometry: GeometryProxy) {
        // COMBO音效 - 更强烈 🔊
        SoundManager.shared.playComboSound(comboCount: comboCount)
        
        // 能量涌动的触觉 📳
        HapticsManager.shared.playComboFeedback(comboLevel: comboCount)
        
        // 更强烈的收缩和反弹 + 屏幕震动感
        let intensity = min(0.15 + Double(comboCount) * 0.01, 0.25)
        
        // 快速收缩
        withAnimation(.spring(response: 0.15, dampingFraction: 0.5)) {
            coreScale = 1.0 - intensity
            energyLevel = min(energyLevel + 0.15, 1.0)
        }
        
        // 爆发反弹
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.08) {
            withAnimation(.spring(response: 0.25, dampingFraction: 0.4)) {
                coreScale = 1.0 + intensity * 0.6
            }
        }
        
        // 稳定回归
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.2) {
            withAnimation(.spring(response: 0.3, dampingFraction: 0.6)) {
                coreScale = 1.0
            }
        }
        
        // 创建多条能量流线显示COMBO
        createEnergyStream(from: location, to: geometry.size, manaAmount: 2)
        
        // 连击提示 - 额外的视觉冲击
        if comboCount > 3 {
            // 额外的粒子爆发
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.05) {
                let offset1 = CGPoint(x: location.x + 30, y: location.y - 30)
                createEnergyStream(from: offset1, to: geometry.size, manaAmount: 0)
            }
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.1) {
                let offset2 = CGPoint(x: location.x - 30, y: location.y + 30)
                createEnergyStream(from: offset2, to: geometry.size, manaAmount: 0)
            }
        }
    }
    
    private func handleCritical(at location: CGPoint, in geometry: GeometryProxy) {
        HapticsManager.shared.playCriticalFeedback()
        SoundManager.shared.playCriticalSound()
        
        // 屏幕反色闪烁
        withAnimation(.easeInOut(duration: 0.1)) {
            coreScale = 1.3
            energyLevel = 1.0
        }
        
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.1) {
            withAnimation(.spring(response: 0.3, dampingFraction: 0.5)) {
                coreScale = 1.0
            }
        }
        
        createEnergyStream(from: location, to: geometry.size, manaAmount: 10)
    }
    
    
    private func startLongPress(at location: CGPoint, in geometry: GeometryProxy) {
        isLongPressActive = true
        
        // 长按初始反馈
        HapticsManager.shared.playLongPressFeedback()
        
        // 光核膨胀
        withAnimation(.spring(response: 0.4, dampingFraction: 0.6)) {
            coreScale = 1.1
            energyLevel = min(energyLevel + 0.3, 1.0)
        }
        
        // 持续能量输送
        continuousEnergyFlow(at: location, in: geometry)
    }
    
    private func continuousEnergyFlow(at location: CGPoint, in geometry: GeometryProxy) {
        guard isLongPressActive else { return }
        
        // 播放音效
        SoundManager.shared.playTapSound()
        
        // 轻触觉
        HapticsManager.shared.playTapFeedback(intensity: 0.4)
        
        // 创建能量流
        createEnergyStream(from: location, to: geometry.size, manaAmount: 1)
        
        // 0.12秒后继续
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.12) { [self] in
            self.continuousEnergyFlow(at: location, in: geometry)
        }
    }
    
    private func stopLongPress() {
        isLongPressActive = false
        
        // 恢复光核
        withAnimation(.spring(response: 0.3, dampingFraction: 0.7)) {
            coreScale = 1.0
        }
    }
    
    private func createEnergyStream(from start: CGPoint, to size: CGSize, manaAmount: Int) {
        let center = CGPoint(x: size.width / 2, y: size.height / 2)
        let stream = EnergyStreamData(
            startPosition: start,
            endPosition: center,
            manaAmount: manaAmount
        )
        energyStreams.append(stream)
    }
    
    private func removeEnergyStream(_ stream: EnergyStreamData) {
        energyStreams.removeAll { $0.id == stream.id }
        
        // 光核闪烁效果
        withAnimation(.easeOut(duration: 0.1)) {
            coreScale = 1.05
        }
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.1) {
            withAnimation(.spring(response: 0.2, dampingFraction: 0.6)) {
                coreScale = 1.0
            }
        }
        
        // 增加MANA
        manaStore.addMana(amount: stream.manaAmount)
        
        // 创建从光核到计数器的流线
        let screenCenter = CGPoint(x: UIScreen.main.bounds.width / 2, y: UIScreen.main.bounds.height / 2)
        let counterPosition = CGPoint(x: UIScreen.main.bounds.width / 2, y: 85)
        
        let manaStream = ManaStreamData(
            startPosition: screenCenter,
            endPosition: counterPosition
        )
        manaStreams.append(manaStream)
        
        // 检查是否可以显示神谕
        if manaStore.canShowOracle() {
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.5) {
                withAnimation {
                    showOracle = true
                }
            }
        }
    }
    
    private func initializeParticles() {
        particles = (0..<3000).map { _ in
            CoreParticle(
                angle: Double.random(in: 0...(2 * .pi)),
                radius: Double.random(in: 20...120),
                size: Double.random(in: 1...3),
                opacity: Double.random(in: 0.3...0.9),
                orbitSpeed: Double.random(in: 0.1...0.5)
            )
        }
    }
    
    private func updateBreathing() {
        // 超级平滑的呼吸节奏 - 12次/分钟 = 5秒/次
        // 使用更小的增量确保连续性
        breathingPhase += 0.02094 // 精确计算：2π / (5秒 * 60帧)
        
        // 使用模运算而不是重置，避免断帧
        if breathingPhase > 2 * .pi * 10 {
            breathingPhase = breathingPhase.truncatingRemainder(dividingBy: 2 * .pi)
        }
    }
    
    private func updateEnergyLevel() {
        if energyLevel > 0 {
            // 更缓慢的能量衰减，营造持久的冥想状态
            energyLevel = max(0, energyLevel - 0.0005)
        }
    }
}

struct EnergyStreamData: Identifiable {
    let id = UUID()
    let startPosition: CGPoint
    let endPosition: CGPoint
    let manaAmount: Int
}

struct ManaStreamData: Identifiable {
    let id = UUID()
    let startPosition: CGPoint
    let endPosition: CGPoint
}



