//
//  ContentView.swift
//  Daimon
//
//  主内容视图 - 启动界面 + 主界面
//

import SwiftUI

struct ContentView: View {
    @State private var launchComplete = false
    
    var body: some View {
        ZStack {
            if launchComplete {
                MainView()
                    .transition(.opacity)
            } else {
                LaunchView(launchComplete: $launchComplete)
                    .transition(.opacity)
            }
        }
        .preferredColorScheme(.dark)
        .statusBarHidden(true)
    }
}

#Preview {
    ContentView()
}
