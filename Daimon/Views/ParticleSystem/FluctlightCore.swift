//
//  FluctlightCore.swift
//  Daimon
//
//  量子光核 - 宇宙冥想粒子系统
//

import SwiftUI

struct FluctlightCore: View {
    @Binding var breathingPhase: Double
    @Binding var energyLevel: Double // 0.0 - 1.0
    let particles: [CoreParticle]
    
    var body: some View {
        ZStack {
            // 最外层宇宙光晕 - 缓慢脉动
            Circle()
                .fill(
                    RadialGradient(
                        gradient: Gradient(colors: [
                            energyColor.opacity(0.15 * pulseOpacity),
                            energyColor.opacity(0.05 * pulseOpacity),
                            Color.clear
                        ]),
                        center: .center,
                        startRadius: 0,
                        endRadius: 200 * outerBreathingScale
                    )
                )
                .frame(width: 400, height: 400)
                .blur(radius: 30)
            
            // 中层光晕 - 主呼吸节奏
            Circle()
                .fill(
                    RadialGradient(
                        gradient: Gradient(colors: [
                            energyColor.opacity(0.3),
                            energyColor.opacity(0.15),
                            Color.clear
                        ]),
                        center: .center,
                        startRadius: 0,
                        endRadius: 150 * breathingScale
                    )
                )
                .frame(width: 300, height: 300)
                .blur(radius: 20)
            
            // 粒子系统 - 优雅的螺旋运动
            Canvas { context, size in
                let center = CGPoint(x: size.width / 2, y: size.height / 2)
                
                for (index, particle) in particles.enumerated() {
                    // 每个粒子有自己的相位偏移，创造波浪效果
                    let phaseOffset = Double(index) / Double(particles.count) * 2 * .pi
                    let localPhase = breathingPhase + phaseOffset
                    
                    // 螺旋角度 - 平滑旋转
                    let spiralAngle = particle.angle + breathingPhase * particle.orbitSpeed * 0.1
                    
                    // 呼吸半径 - 三角函数叠加创造自然呼吸
                    let breathRadius = particle.radius * breathingScale
                    let microBreath = sin(localPhase * 2) * 3 // 微小的个体呼吸
                    let finalRadius = breathRadius + microBreath
                    
                    // 计算位置
                    let x = center.x + cos(spiralAngle) * finalRadius
                    let y = center.y + sin(spiralAngle) * finalRadius
                    
                    // 粒子大小随呼吸变化
                    let breathSize = particle.size * (1.0 + sin(localPhase) * 0.15)
                    
                    // 透明度随呼吸脉动
                    let breathOpacity = particle.opacity * (0.8 + sin(localPhase) * 0.2)
                    
                    var path = Path()
                    path.addEllipse(in: CGRect(
                        x: x - breathSize / 2,
                        y: y - breathSize / 2,
                        width: breathSize,
                        height: breathSize
                    ))
                    
                    // 主粒子颜色
                    context.fill(
                        path,
                        with: .color(energyColor.opacity(breathOpacity))
                    )
                    
                    // 内发光
                    context.fill(
                        path,
                        with: .color(.white.opacity(breathOpacity * 0.4))
                    )
                    
                    // 能量高时添加额外光晕
                    if energyLevel > 0.5 {
                        let glowPath = Path(ellipseIn: CGRect(
                            x: x - breathSize,
                            y: y - breathSize,
                            width: breathSize * 2,
                            height: breathSize * 2
                        ))
                        context.fill(
                            glowPath,
                            with: .color(energyColor.opacity(breathOpacity * 0.1 * energyLevel))
                        )
                    }
                }
            }
            .frame(width: 300, height: 300)
            .blur(radius: 0.3)
            
            // 核心 - 深度呼吸
            ZStack {
                // 外核心光晕
                Circle()
                    .fill(
                        RadialGradient(
                            gradient: Gradient(colors: [
                                Color.white.opacity(0.3),
                                energyColor.opacity(0.6),
                                energyColor.opacity(0.2),
                                Color.clear
                            ]),
                            center: .center,
                            startRadius: 0,
                            endRadius: 60 * breathingScale
                        )
                    )
                    .frame(width: 120 * breathingScale, height: 120 * breathingScale)
                    .blur(radius: 10)
                
                // 内核心
                Circle()
                    .fill(
                        RadialGradient(
                            gradient: Gradient(colors: [
                                Color.white,
                                Color.white.opacity(0.9),
                                energyColor.opacity(0.8),
                                energyColor.opacity(0.4)
                            ]),
                            center: .center,
                            startRadius: 0,
                            endRadius: 35
                        )
                    )
                    .frame(width: 70 * breathingScale, height: 70 * breathingScale)
                    .blur(radius: 3)
                
                // 最内核 - 纯粹的光
                Circle()
                    .fill(Color.white)
                    .frame(width: 20 * breathingScale, height: 20 * breathingScale)
                    .blur(radius: 2)
            }
        }
    }
    
    // 主呼吸缩放 - 深度呼吸
    // 主呼吸缩放 - 超级平滑
    private var breathingScale: Double {
        let base = 1.0
        // 使用更平滑的正弦波叠加
        let breath = sin(breathingPhase) * 0.06
        return base + breath
    }
    
    // 外层光晕的更慢呼吸
    private var outerBreathingScale: Double {
        let base = 1.0
        let slowBreath = sin(breathingPhase * 0.7) * 0.1 // 更慢更深的呼吸
        return base + slowBreath
    }
    
    // 脉冲透明度
    private var pulseOpacity: Double {
        0.7 + sin(breathingPhase * 0.5) * 0.3
    }
    
    // 能量颜色 - 更柔和的过渡
    private var energyColor: Color {
        let hue: Double
        let saturation: Double
        let brightness: Double
        
        if energyLevel > 0.8 {
            // 高能量 - 温暖的金色
            hue = 0.12 + sin(breathingPhase * 0.3) * 0.02
            saturation = 0.85
            brightness = 1.0
        } else if energyLevel > 0.5 {
            // 中能量 - 神秘青色
            hue = 0.55 + sin(breathingPhase * 0.3) * 0.02
            saturation = 0.7
            brightness = 1.0
        } else {
            // 低能量 - 纯净白色带微妙色调
            hue = 0.6
            saturation = 0.1 + sin(breathingPhase * 0.2) * 0.05
            brightness = 1.0
        }
        
        return Color(hue: hue, saturation: saturation, brightness: brightness)
    }
}

struct CoreParticle: Identifiable {
    let id = UUID()
    let angle: Double
    let radius: Double
    let size: Double
    let opacity: Double
    let orbitSpeed: Double
}

