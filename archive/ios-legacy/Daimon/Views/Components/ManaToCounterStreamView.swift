//
//  ManaToCounterStreamView.swift
//  Daimon
//
//  从光核到MANA计数器的能量流线
//

import SwiftUI

struct ManaToCounterStreamView: View {
    let startPosition: CGPoint
    let endPosition: CGPoint
    
    @State private var progress: Double = 0.0
    @State private var opacity: Double = 1.0
    
    var body: some View {
        Canvas { context, size in
            if progress > 0 && opacity > 0 {
                // 简单直线上升的能量流
                let currentY = startPosition.y + (endPosition.y - startPosition.y) * progress
                let position = CGPoint(x: endPosition.x, y: currentY)
                
                // 绘制小光点
                var path = Path()
                path.addEllipse(in: CGRect(
                    x: position.x - 2,
                    y: position.y - 2,
                    width: 4,
                    height: 4
                ))
                
                context.fill(
                    path,
                    with: .color(Color.green.opacity(opacity * 0.8))
                )
                
                // 拖尾效果
                var trailPath = Path()
                trailPath.addEllipse(in: CGRect(
                    x: position.x - 1,
                    y: position.y - 8,
                    width: 2,
                    height: 6
                ))
                
                context.fill(
                    trailPath,
                    with: .color(Color.green.opacity(opacity * 0.3))
                )
            }
        }
        .onAppear {
            startAnimation()
        }
    }
    
    private func startAnimation() {
        // 稍微延迟开始，让能量流先到达光核
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.3) {
            withAnimation(.easeOut(duration: 0.3)) {
                self.progress = 1.0
            }
            
            // 淡出
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.25) {
                withAnimation(.easeOut(duration: 0.1)) {
                    self.opacity = 0.0
                }
            }
        }
    }
}

