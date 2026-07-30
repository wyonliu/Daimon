//
//  DaimonApp.swift
//  Daimon
//
//  Awaken Your Inner God
//

import SwiftUI

@main
struct DaimonApp: App {
    init() {
        // 初始化触觉引擎
        HapticsManager.shared.prepareHaptics()
    }
    
    var body: some Scene {
        WindowGroup {
            ContentView()
        }
    }
}
