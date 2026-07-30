//
//  Particle.swift
//  Daimon
//
//  粒子数据模型
//

import SwiftUI

struct Particle: Identifiable {
    let id = UUID()
    var position: CGPoint
    var velocity: CGVector
    var size: CGFloat
    var opacity: Double
    var hue: Double
    var life: Double = 1.0
    
    init(position: CGPoint, velocity: CGVector = .zero, size: CGFloat = 2, opacity: Double = 1.0, hue: Double = 0.0) {
        self.position = position
        self.velocity = velocity
        self.size = size
        self.opacity = opacity
        self.hue = hue
    }
}

