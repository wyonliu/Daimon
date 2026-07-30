//
//  ManaCounterView.swift
//  Daimon
//
//  MANA 计数器 - 老虎机滚动效果
//

import SwiftUI

struct ManaCounterView: View {
    @Binding var mana: Int
    @State private var displayMana: Int = 0
    @State private var isAnimating = false
    
    var body: some View {
        HStack(spacing: 4) {
            Text("MANA")
                .font(.custom("Menlo", size: 14))
                .fontWeight(.bold)
                .foregroundColor(.cyan)
                .tracking(2)
            
            Text(":")
                .font(.custom("Menlo", size: 14))
                .foregroundColor(.cyan.opacity(0.6))
            
            // 老虎机滚动数字
            HStack(spacing: 2) {
                ForEach(0..<4, id: \.self) { index in
                    DigitRollerView(
                        digit: digitAt(index, of: displayMana),
                        isAnimating: isAnimating
                    )
                }
            }
        }
        .padding(.horizontal, 16)
        .padding(.vertical, 8)
        .background(
            Capsule()
                .fill(Color.black.opacity(0.6))
                .overlay(
                    Capsule()
                        .stroke(Color.cyan.opacity(0.3), lineWidth: 1)
                )
        )
        .onChange(of: mana) { newValue in
            animateToNewValue(newValue)
        }
        .onAppear {
            displayMana = mana
        }
    }
    
    private func digitAt(_ position: Int, of number: Int) -> Int {
        let divisor = Int(pow(10.0, Double(3 - position)))
        return (number / divisor) % 10
    }
    
    private func animateToNewValue(_ newValue: Int) {
        isAnimating = true
        
        let difference = newValue - displayMana
        let steps = min(abs(difference), 10)
        let stepDuration = 0.05
        
        for i in 0...steps {
            DispatchQueue.main.asyncAfter(deadline: .now() + Double(i) * stepDuration) {
                let progress = Double(i) / Double(steps)
                displayMana = displayMana + Int(Double(difference) * progress)
                
                if i == steps {
                    displayMana = newValue
                    isAnimating = false
                }
            }
        }
    }
}

struct DigitRollerView: View {
    let digit: Int
    let isAnimating: Bool
    
    @State private var offset: CGFloat = 0
    
    var body: some View {
        ZStack {
            // 主数字
            Text("\(digit)")
                .font(.custom("Menlo", size: 20))
                .fontWeight(.bold)
                .foregroundColor(.green)
                .offset(y: offset)
            
            // 滚动效果 - 上方数字
            Text("\((digit + 9) % 10)")
                .font(.custom("Menlo", size: 20))
                .fontWeight(.bold)
                .foregroundColor(.green.opacity(0.3))
                .offset(y: offset - 25)
            
            // 滚动效果 - 下方数字
            Text("\((digit + 1) % 10)")
                .font(.custom("Menlo", size: 20))
                .fontWeight(.bold)
                .foregroundColor(.green.opacity(0.3))
                .offset(y: offset + 25)
        }
        .frame(width: 16, height: 25)
        .clipped()
        .onChange(of: digit) { _ in
            withAnimation(.spring(response: 0.3, dampingFraction: 0.6)) {
                offset = -5
            }
            
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.15) {
                withAnimation(.spring(response: 0.2, dampingFraction: 0.8)) {
                    offset = 0
                }
            }
        }
    }
}

