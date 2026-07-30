//
//  LaunchView.swift
//  Daimon
//
//  启动界面 - 代码流效果
//

import SwiftUI

struct LaunchView: View {
    @State private var lines: [String] = []
    @State private var showCore = false
    @State private var coreScale: CGFloat = 0.0
    @Binding var launchComplete: Bool
    
    private let bootSequence = [
        "Loading Fluctlight modules..",
        "Syncing Neural Link...",
        "Initializing Quantum Core...",
        "Establishing Daimon Protocol...",
        "Calibrating Mana Receptors...",
        "Daimon System Online...."
    ]
    
    var body: some View {
        ZStack {
            Color.black.ignoresSafeArea()
            
            if !showCore {
                VStack(alignment: .leading, spacing: 8) {
                    ForEach(lines.indices, id: \.self) { index in
                        HStack {
                            Text(lines[index])
                                .font(.system(size: 12, weight: .regular, design: .monospaced))
                                .foregroundColor(.green)
                            
                            if index < lines.count - 1 || lines[index].contains("Online") {
                                Text("OK")
                                    .font(.system(size: 12, weight: .bold, design: .monospaced))
                                    .foregroundColor(.green)
                            }
                        }
                        .transition(.opacity)
                    }
                }
                .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .bottomLeading)
                .padding(20)
            }
            
            if showCore {
                Circle()
                    .fill(
                        RadialGradient(
                            gradient: Gradient(colors: [
                                Color.white.opacity(0.9),
                                Color.cyan.opacity(0.5),
                                Color.clear
                            ]),
                            center: .center,
                            startRadius: 0,
                            endRadius: 80
                        )
                    )
                    .frame(width: 160, height: 160)
                    .scaleEffect(coreScale)
                    .blur(radius: 10)
            }
        }
        .onAppear {
            startBootSequence()
        }
    }
    
    private func startBootSequence() {
        for (index, line) in bootSequence.enumerated() {
            DispatchQueue.main.asyncAfter(deadline: .now() + Double(index) * 0.4) {
                withAnimation(.easeOut(duration: 0.2)) {
                    lines.append(line)
                }
                
                // 最后一行显示后，触发光核动画
                if index == bootSequence.count - 1 {
                    DispatchQueue.main.asyncAfter(deadline: .now() + 0.5) {
                        triggerCoreAnimation()
                    }
                }
            }
        }
    }
    
    private func triggerCoreAnimation() {
        withAnimation(.easeOut(duration: 0.3)) {
            showCore = true
        }
        
        // 光核收缩效果
        withAnimation(.spring(response: 0.6, dampingFraction: 0.5)) {
            coreScale = 1.2
        }
        
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.3) {
            withAnimation(.spring(response: 0.4, dampingFraction: 0.6)) {
                coreScale = 0.8
            }
            
            // 播放重低音触觉反馈
            HapticsManager.shared.playCriticalFeedback()
        }
        
        // 完成启动
        DispatchQueue.main.asyncAfter(deadline: .now() + 1.0) {
            withAnimation(.easeOut(duration: 0.5)) {
                launchComplete = true
            }
        }
    }
}

