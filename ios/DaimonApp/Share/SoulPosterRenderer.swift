import SwiftUI
import CoreImage.CIFilterBuiltins
import DaimonCore

/// Museum-grade 3:4 Editorial Share Card (`1080×1440` @3x) with real scannable `CIQRCodeGenerator` seal
/// ready for Instagram Story, TikTok, and Xiaohongshu sharing.
public struct SoulPosterCardView: View {
    public let userName: String
    public let chart: BaZiChart
    public let sunSignName: String
    public let isZh: Bool

    public init(userName: String, chart: BaZiChart, sunSignName: String, isZh: Bool) {
        self.userName = userName
        self.chart = chart
        self.sunSignName = sunSignName
        self.isZh = isZh
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: 18) {
            HStack {
                Text("DAIMON · NATAL SOUL PRISM")
                    .font(.system(size: 10, weight: .semibold, design: .monospaced))
                    .tracking(2.2)
                    .foregroundStyle(DaimonTheme.champagneGold)
                Spacer()
                Text(sunSignName.uppercased())
                    .font(.system(size: 10, weight: .medium, design: .monospaced))
                    .foregroundStyle(DaimonTheme.mutedPaper)
            }

            HStack(alignment: .center) {
                VStack(alignment: .leading, spacing: 4) {
                    Text(userName)
                        .font(.system(size: 24, weight: .bold, design: .serif))
                        .foregroundStyle(DaimonTheme.xuanPaper)
                    Text(isZh ? chart.guardianTitleZh : chart.guardianTitleEn)
                        .font(.system(size: 12, weight: .medium))
                        .foregroundStyle(DaimonTheme.champagneGold)
                }
                Spacer()
                Text(chart.day.stem)
                    .font(.system(size: 46, weight: .bold, design: .serif))
                    .foregroundStyle(DaimonTheme.mineralColor(for: chart.day.stemElement.en))
            }

            HStack(spacing: 8) {
                posterPillar(label: isZh ? "年" : "YR", gz: chart.year.ganZhi)
                posterPillar(label: isZh ? "月" : "MO", gz: chart.month.ganZhi)
                posterPillar(label: isZh ? "日" : "DAY", gz: chart.day.ganZhi)
                posterPillar(label: isZh ? "時" : "HR", gz: chart.hour?.ganZhi ?? "○")
            }
            .padding(.vertical, 8)

            VStack(alignment: .leading, spacing: 10) {
                VStack(alignment: .leading, spacing: 3) {
                    Text(isZh ? "白晝氣場" : "DAYLIGHT AURA")
                        .font(.system(size: 9, weight: .semibold))
                        .tracking(1.6)
                        .foregroundStyle(DaimonTheme.champagneGold)
                    Text(isZh ? chart.daylightAuraZh : chart.daylightAuraEn)
                        .font(.system(size: 12))
                        .foregroundStyle(DaimonTheme.xuanPaper)
                }
                VStack(alignment: .leading, spacing: 3) {
                    Text(isZh ? "凌晨兩點暗面" : "2 AM SHADOW")
                        .font(.system(size: 9, weight: .semibold))
                        .tracking(1.6)
                        .foregroundStyle(DaimonTheme.paleGold)
                    Text(isZh ? chart.midnightShadowZh : chart.midnightShadowEn)
                        .font(.system(size: 12))
                        .foregroundStyle(DaimonTheme.mutedPaper)
                }
            }

            Spacer()

            HStack(alignment: .center, spacing: 12) {
                if let qrImage = Self.makeQRImage(url: DaimonReleaseInfo.canonicalDomain) {
                    qrImage
                        .interpolation(.none)
                        .resizable()
                        .frame(width: 44, height: 44)
                        .padding(4)
                        .background(RoundedRectangle(cornerRadius: 6).fill(DaimonTheme.xuanPaper))
                }
                VStack(alignment: .leading, spacing: 2) {
                    Text("DAIMON.QUEST")
                        .font(.system(size: 11, weight: .bold, design: .monospaced))
                        .tracking(1.8)
                        .foregroundStyle(DaimonTheme.paleGold)
                    Text(isZh ? "掃碼校準你的真太陽時與十年大運" : "Scan to decode your True Solar Pillars & 10-year timing")
                        .font(.system(size: 9))
                        .foregroundStyle(DaimonTheme.subtleInk)
                }
                Spacer()
            }
        }
        .padding(26)
        .frame(width: 360, height: 480) // Exact 3:4 portrait aspect ratio
        .background(DaimonTheme.obsidian)
        .overlay(
            RoundedRectangle(cornerRadius: 0)
                .strokeBorder(DaimonTheme.champagneGold.opacity(0.45), lineWidth: 1.5)
                .padding(10)
        )
    }

    private func posterPillar(label: String, gz: String) -> some View {
        VStack(spacing: 3) {
            Text(label)
                .font(.system(size: 9, design: .monospaced))
                .foregroundStyle(DaimonTheme.subtleInk)
            Text(gz)
                .font(.system(size: 16, weight: .semibold, design: .serif))
                .foregroundStyle(DaimonTheme.xuanPaper)
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, 8)
        .background(RoundedRectangle(cornerRadius: 8).fill(DaimonTheme.obsidianRaised))
    }

    public static func makeQRImage(url: String) -> Image? {
        let context = CIContext()
        let filter = CIFilter.qrCodeGenerator()
        filter.message = Data(url.utf8)
        filter.correctionLevel = "M"
        guard let outputImage = filter.outputImage,
              let cgimg = context.createCGImage(outputImage, from: outputImage.extent) else {
            return nil
        }
        return Image(decorative: cgimg, scale: 1.0)
    }
}
