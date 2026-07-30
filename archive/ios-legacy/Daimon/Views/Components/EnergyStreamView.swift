//
//  EnergyStreamView.swift
//  Daimon
//
//  能量流线传输效果
//

import SwiftUI

struct EnergyStreamView: View {
    let startPosition: CGPoint
    let endPosition: CGPoint
    let onComplete: () -> Void
    
    @State private var progress: Double = 0.0
    @State private var particleOffsets: [CGFloat] = []
    
    private let particleCount = 8
    
    var body: some View {
        Canvas { context, size in
            // 绘制多个能量粒子 - 更柔和的流动
            for index in 0..<particleCount {
                let particleProgress = min(max(progress - Double(index) * 0.08, 0), 1.0)
                
                if particleProgress > 0 && particleProgress < 1.0 {
                    let position = pointOnPath(at: particleProgress)
                    
                    // 粒子大小 - 平滑变化
                    let baseSizeMultiplier = sin(particleProgress * .pi)
                    let size: CGFloat = 3 + CGFloat(baseSizeMultiplier) * 5
                    
                    // 透明度 - 柔和渐变
                    let opacity = sin(particleProgress * .pi) * 0.9
                    
                    // 三层光晕效果 - 更柔和
                    
                    // 最外层光晕 - 极淡
                    var outerGlow = Path()
                    outerGlow.addEllipse(in: CGRect(
                        x: position.x - size * 2,
                        y: position.y - size * 2,
                        width: size * 4,
                        height: size * 4
                    ))
                    context.fill(
                        outerGlow,
                        with: .color(Color.cyan.opacity(opacity * 0.1))
                    )
                    
                    // 中层光晕
                    var middleGlow = Path()
                    middleGlow.addEllipse(in: CGRect(
                        x: position.x - size,
                        y: position.y - size,
                        width: size * 2,
                        height: size * 2
                    ))
                    context.fill(
                        middleGlow,
                        with: .color(Color.cyan.opacity(opacity * 0.4))
                    )
                    
                    // 内核心 - 白色
                    var corePath = Path()
                    corePath.addEllipse(in: CGRect(
                        x: position.x - size / 2,
                        y: position.y - size / 2,
                        width: size,
                        height: size
                    ))
                    context.fill(
                        corePath,
                        with: .color(Color.white.opacity(opacity * 0.9))
                    )
                }
            }
        }
        .onAppear {
            startAnimation()
        }
    }
    
    private func createFlowPath() -> Path {
        var path = Path()
        path.move(to: startPosition)
        
        // 创建流畅的贝塞尔曲线
        let controlPoint1 = CGPoint(
            x: startPosition.x + (endPosition.x - startPosition.x) * 0.3,
            y: startPosition.y + (endPosition.y - startPosition.y) * 0.2
        )
        
        let controlPoint2 = CGPoint(
            x: startPosition.x + (endPosition.x - startPosition.x) * 0.7,
            y: startPosition.y + (endPosition.y - startPosition.y) * 0.8
        )
        
        path.addCurve(
            to: endPosition,
            control1: controlPoint1,
            control2: controlPoint2
        )
        
        return path
    }
    
    private func pointOnPath(at t: Double) -> CGPoint {
        // 贝塞尔曲线上的点
        let controlPoint1 = CGPoint(
            x: startPosition.x + (endPosition.x - startPosition.x) * 0.3,
            y: startPosition.y + (endPosition.y - startPosition.y) * 0.2
        )
        
        let controlPoint2 = CGPoint(
            x: startPosition.x + (endPosition.x - startPosition.x) * 0.7,
            y: startPosition.y + (endPosition.y - startPosition.y) * 0.8
        )
        
        let t1 = 1 - t
        let t1_2 = t1 * t1
        let t1_3 = t1_2 * t1
        let t_2 = t * t
        let t_3 = t_2 * t
        
        let x = t1_3 * startPosition.x +
                3 * t1_2 * t * controlPoint1.x +
                3 * t1 * t_2 * controlPoint2.x +
                t_3 * endPosition.x
        
        let y = t1_3 * startPosition.y +
                3 * t1_2 * t * controlPoint1.y +
                3 * t1 * t_2 * controlPoint2.y +
                t_3 * endPosition.y
        
        return CGPoint(x: x, y: y)
    }
    
    private func startAnimation() {
        // 初始化粒子偏移
        particleOffsets = (0..<particleCount).map { _ in 0 }
        
        // 主进度动画 - 更快速
        withAnimation(.easeOut(duration: 0.5)) {
            progress = 1.1
        }
        
        // 完成回调
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.5) {
            onComplete()
        }
    }
}

