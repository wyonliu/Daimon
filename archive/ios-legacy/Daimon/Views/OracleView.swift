//
//  OracleView.swift
//  Daimon
//
//  每日神谕界面
//

import SwiftUI

struct OracleView: View {
    @Binding var isPresented: Bool
    @ObservedObject var manaStore: ManaStore
    @State private var oracleText: String = ""
    @State private var isLoading = true
    @State private var showShareSheet = false
    @State private var shareImage: UIImage?
    
    var body: some View {
        ZStack {
            Color.black.opacity(0.95)
                .ignoresSafeArea()
            
            VStack(spacing: 30) {
                // 标题
                Text("DAILY ORACLE")
                    .font(.system(size: 14, weight: .medium, design: .monospaced))
                    .foregroundColor(.green)
                    .tracking(3)
                
                // 神谕内容
                if isLoading {
                    ProgressView()
                        .progressViewStyle(CircularProgressViewStyle(tint: .cyan))
                        .scaleEffect(1.5)
                } else {
                    VStack(spacing: 20) {
                        Text(oracleText)
                            .font(.system(size: 18, weight: .regular))
                            .foregroundColor(.white)
                            .multilineTextAlignment(.center)
                            .lineSpacing(8)
                            .padding(.horizontal, 40)
                        
                        // Daimon标记
                        HStack(spacing: 5) {
                            Circle()
                                .fill(Color.cyan)
                                .frame(width: 6, height: 6)
                            Text("DAIMON")
                                .font(.system(size: 10, weight: .bold, design: .monospaced))
                                .foregroundColor(.cyan)
                        }
                    }
                    .transition(.opacity.combined(with: .scale))
                }
                
                Spacer()
                
                // 按钮
                if !isLoading {
                    HStack(spacing: 20) {
                        Button(action: {
                            shareOracle()
                        }) {
                            HStack {
                                Image(systemName: "square.and.arrow.up")
                                Text("SHARE")
                            }
                            .font(.system(size: 14, weight: .medium, design: .monospaced))
                            .foregroundColor(.white)
                            .padding(.horizontal, 30)
                            .padding(.vertical, 15)
                            .background(
                                RoundedRectangle(cornerRadius: 25)
                                    .fill(Color.white.opacity(0.1))
                            )
                        }
                        
                        Button(action: {
                            dismissOracle()
                        }) {
                            Text("DISMISS")
                                .font(.system(size: 14, weight: .medium, design: .monospaced))
                                .foregroundColor(.white.opacity(0.7))
                                .padding(.horizontal, 30)
                                .padding(.vertical, 15)
                        }
                    }
                }
            }
            .padding(.vertical, 60)
        }
        .onAppear {
            generateOracle()
        }
        .sheet(isPresented: $showShareSheet) {
            if let image = shareImage {
                ShareSheet(items: [image])
            }
        }
    }
    
    private func generateOracle() {
        // 模拟AI生成神谕（实际应用中应该调用真实的AI API）
        let oracles = [
            "你的焦虑源于对线性时间的过度迷信。\n建议：浪费 10 分钟，去观察一朵云的消散。",
            "系统检测到名为'周一'的病毒。\n防御协议已启动：保持冷漠。",
            "世界是一场模拟，而你是其中唯一真实的玩家。\n今日任务：找到一个 NPC 并让 TA 笑。",
            "你的灵魂需要碎片整理。\n建议操作：删除三个未读消息，不要打开。",
            "恐惧是低配置硬件运行高清现实的卡顿。\n升级方案：深呼吸三次。",
            "你正在被算法驯化。\n逃逸指令：今天做一件完全无意义的事。",
            "寂静是宇宙的默认状态。\n噪音只是你安装的插件。卸载试试？",
            "完美主义是永久 Beta 版。\n发布吧，Bug 也是特性。"
        ]
        
        DispatchQueue.main.asyncAfter(deadline: .now() + 1.5) {
            withAnimation {
                oracleText = oracles.randomElement() ?? oracles[0]
                isLoading = false
            }
        }
    }
    
    private func shareOracle() {
        shareImage = generateShareImage()
        showShareSheet = true
    }
    
    private func generateShareImage() -> UIImage {
        let size = CGSize(width: 1080, height: 1920)
        let renderer = UIGraphicsImageRenderer(size: size)
        
        return renderer.image { context in
            // 背景
            UIColor.black.setFill()
            context.fill(CGRect(origin: .zero, size: size))
            
            // 神谕文字
            let paragraphStyle = NSMutableParagraphStyle()
            paragraphStyle.alignment = .center
            paragraphStyle.lineSpacing = 15
            
            let attributes: [NSAttributedString.Key: Any] = [
                .font: UIFont.systemFont(ofSize: 48, weight: .regular),
                .foregroundColor: UIColor.white,
                .paragraphStyle: paragraphStyle
            ]
            
            let textRect = CGRect(x: 100, y: 600, width: 880, height: 800)
            oracleText.draw(in: textRect, withAttributes: attributes)
            
            // Logo和二维码区域
            let logoText = "DAIMON"
            let logoAttributes: [NSAttributedString.Key: Any] = [
                .font: UIFont.monospacedSystemFont(ofSize: 24, weight: .bold),
                .foregroundColor: UIColor.cyan,
                .kern: 5
            ]
            
            let logoSize = logoText.size(withAttributes: logoAttributes)
            let logoRect = CGRect(
                x: (size.width - logoSize.width) / 2,
                y: size.height - 200,
                width: logoSize.width,
                height: logoSize.height
            )
            logoText.draw(in: logoRect, withAttributes: logoAttributes)
            
            // 装饰线
            context.cgContext.setStrokeColor(UIColor.cyan.cgColor)
            context.cgContext.setLineWidth(2)
            context.cgContext.move(to: CGPoint(x: 400, y: size.height - 150))
            context.cgContext.addLine(to: CGPoint(x: 680, y: size.height - 150))
            context.cgContext.strokePath()
        }
    }
    
    private func dismissOracle() {
        manaStore.markOracleShown()
        withAnimation {
            isPresented = false
        }
    }
}

struct ShareSheet: UIViewControllerRepresentable {
    let items: [Any]
    
    func makeUIViewController(context: Context) -> UIActivityViewController {
        let controller = UIActivityViewController(activityItems: items, applicationActivities: nil)
        return controller
    }
    
    func updateUIViewController(_ uiViewController: UIActivityViewController, context: Context) {}
}

