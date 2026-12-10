import SwiftUI
import AVFoundation
import DaimonCore

@MainActor
final class FiveElementAudioController: ObservableObject {
    @Published var isAmbientPlaying: Bool = false
    @Published var isRecordingOwnVoice: Bool = false
    @Published var isPlayingOwnVoice: Bool = false
    @Published var recordingStatusMessage: String?

    private var engine: AVAudioEngine?
    private var sourceNode: AVAudioSourceNode?
    private let synthesizer = AVSpeechSynthesizer()
    private var recorder: AVAudioRecorder?
    private var player: AVAudioPlayer?

    func toggleAmbient(element: DaimonElement) {
        if isAmbientPlaying {
            stopAll()
        } else {
            startAmbient(element: element)
        }
    }

    func startAmbient(element: DaimonElement) {
        stopAmbientOnly()
        #if os(iOS)
        try? AVAudioSession.sharedInstance().setCategory(.playAndRecord, mode: .default, options: [.defaultToSpeaker, .mixWithOthers])
        try? AVAudioSession.sharedInstance().setActive(true)
        #endif

        let eng = AVAudioEngine()
        let format = eng.outputNode.inputFormat(forBus: 0)
        let sampleRate = format.sampleRate > 0 ? format.sampleRate : 44100.0
        let baseHz = VowTimingEngine.soundscapeMeta(for: element).hz
        let fifthHz = baseHz * 1.5
        let swellHz = element == .water ? 0.08 : 0.11

        final class OscBox: @unchecked Sendable {
            var phase1: Double = 0
            var phase2: Double = 0
            var lfoPhase: Double = 0
            var noiseState: UInt64 = 0x9E3779B97F4A7C15
        }
        let osc = OscBox()

        let node = AVAudioSourceNode { _, _, frameCount, audioBufferList -> OSStatus in
            let abl = UnsafeMutableAudioBufferListPointer(audioBufferList)
            let twoPi = Double.pi * 2.0
            let inc1 = twoPi * baseHz / sampleRate
            let inc2 = twoPi * fifthHz / sampleRate
            let incLfo = twoPi * swellHz / sampleRate

            for frame in 0..<Int(frameCount) {
                osc.phase1 += inc1
                if osc.phase1 > twoPi { osc.phase1 -= twoPi }
                osc.phase2 += inc2
                if osc.phase2 > twoPi { osc.phase2 -= twoPi }
                osc.lfoPhase += incLfo
                if osc.lfoPhase > twoPi { osc.lfoPhase -= twoPi }

                osc.noiseState = osc.noiseState &* 6364136223846793005 &+ 1442695040888963407
                let white = (Double(Int64(bitPattern: osc.noiseState)) / Double(Int64.max)) * 0.014

                let breath = 0.55 + 0.45 * sin(osc.lfoPhase)
                let tone = (sin(osc.phase1) * 0.065 + sin(osc.phase2) * 0.025) * breath
                let sample = Float(tone + white * breath)

                for buf in abl {
                    let ptr = buf.mData?.assumingMemoryBound(to: Float.self)
                    ptr?[frame] = sample
                }
            }
            return noErr
        }

        eng.attach(node)
        eng.connect(node, to: eng.mainMixerNode, format: format)
        do {
            try eng.start()
            self.engine = eng
            self.sourceNode = node
            self.isAmbientPlaying = true
        } catch {
            self.isAmbientPlaying = false
        }
    }

    func playGuardianEcho(text: String, element: DaimonElement, isZh: Bool) {
        if !isAmbientPlaying {
            startAmbient(element: element)
        }
        synthesizer.stopSpeaking(at: .immediate)
        let utterance = AVSpeechUtterance(string: text)
        utterance.voice = AVSpeechSynthesisVoice(language: isZh ? "zh-TW" : "en-US")
        utterance.rate = 0.44
        utterance.pitchMultiplier = 0.96
        utterance.volume = 0.92
        synthesizer.speak(utterance)
    }

    private func ownVoiceURL(vowID: String) -> URL {
        let base = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask).first!
        let dir = base.appendingPathComponent("DaimonVows", isDirectory: true)
        try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        return dir.appendingPathComponent("vow-\(vowID).m4a")
    }

    func hasOwnVoiceFile(vowID: String) -> Bool {
        FileManager.default.fileExists(atPath: ownVoiceURL(vowID: vowID).path)
    }

    func toggleOwnVoiceRecording(vowID: String, isZh: Bool, onSaved: () -> Void) {
        if isRecordingOwnVoice {
            recorder?.stop()
            recorder = nil
            isRecordingOwnVoice = false
            recordingStatusMessage = isZh ? "本我言靈已私密刻印於本機。" : "Own-voice imprint saved privately on device."
            onSaved()
            return
        }

        #if os(iOS)
        Task {
            let granted = await AVAudioApplication.requestRecordPermission()
            guard granted else {
                self.recordingStatusMessage = isZh ? "請於系統設定開啟麥克風權限以錄製本我言靈。" : "Enable Microphone access in Settings to imprint your own voice."
                return
            }
            self.beginRecording(vowID: vowID, isZh: isZh)
        }
        #endif
    }

    private func beginRecording(vowID: String, isZh: Bool) {
        #if os(iOS)
        try? AVAudioSession.sharedInstance().setCategory(.playAndRecord, mode: .default, options: [.defaultToSpeaker, .mixWithOthers])
        try? AVAudioSession.sharedInstance().setActive(true)
        #endif
        let url = ownVoiceURL(vowID: vowID)
        let settings: [String: Any] = [
            AVFormatIDKey: Int(kAudioFormatMPEG4AAC),
            AVSampleRateKey: 44100,
            AVNumberOfChannelsKey: 1,
            AVEncoderAudioQualityKey: AVAudioQuality.high.rawValue
        ]
        do {
            let rec = try AVAudioRecorder(url: url, settings: settings)
            rec.record(forDuration: 25.0)
            self.recorder = rec
            self.isRecordingOwnVoice = true
            self.recordingStatusMessage = isZh ? "正在聆聽跟讀…讀完三句言靈後再點一次即可封存。" : "Recording... Read the 3 lines aloud, then tap again to seal."
        } catch {
            self.recordingStatusMessage = error.localizedDescription
        }
    }

    func playOwnVoiceWithSoundscape(vowID: String, element: DaimonElement) {
        let url = ownVoiceURL(vowID: vowID)
        guard FileManager.default.fileExists(atPath: url.path) else { return }
        if !isAmbientPlaying {
            startAmbient(element: element)
        }
        do {
            let p = try AVAudioPlayer(contentsOf: url)
            p.volume = 1.0
            p.play()
            self.player = p
            self.isPlayingOwnVoice = true
        } catch {
            self.isPlayingOwnVoice = false
        }
    }

    private func stopAmbientOnly() {
        engine?.stop()
        engine = nil
        sourceNode = nil
        isAmbientPlaying = false
    }

    func stopAll() {
        synthesizer.stopSpeaking(at: .immediate)
        player?.stop()
        isPlayingOwnVoice = false
        if isRecordingOwnVoice {
            recorder?.stop()
            isRecordingOwnVoice = false
        }
        stopAmbientOnly()
    }
}

public struct VowSanctuaryView: View {
    public let chart: BaZiChart
    public let isZh: Bool

    @StateObject private var audio = FiveElementAudioController()
    @State private var vows: [VowRecord] = []
    @State private var selectedDomain: VowDomain = .career
    @State private var desireInput: String = ""
    @State private var sensoryInput: String = ""
    @State private var shadowInput: String = ""
    @State private var isCreatingNew: Bool = false
    @State private var isSynthesizingCloudEcho: Bool = false

    public static let storageKey = "daimon.vowSanctuary.records.v1"

    public init(chart: BaZiChart, isZh: Bool) {
        self.chart = chart
        self.isZh = isZh
    }

    public var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 18) {
                headerCard

                if let active = vows.first(where: { $0.fulfilledAtISO == nil }), !isCreatingNew {
                    activeVowView(vow: active)
                } else {
                    threeQuestionComposer
                }

                let fulfilled = vows.filter { $0.fulfilledAtISO != nil }
                if !fulfilled.isEmpty {
                    fulfilledLedgerSection(items: fulfilled)
                }
            }
            .padding(18)
        }
        .background(DaimonTheme.obsidian.ignoresSafeArea())
        .onAppear {
            loadVows()
        }
        .onDisappear {
            audio.stopAll()
        }
    }

    private var headerCard: some View {
        VStack(alignment: .leading, spacing: 6) {
            HStack {
                Text(isZh ? "心願聖殿 · 迴響" : "VOW SANCTUARY · FUTURE ECHO")
                    .font(.system(size: 11, weight: .semibold, design: .monospaced))
                    .tracking(1.8)
                    .foregroundStyle(DaimonTheme.champagneGold)
                Spacer()
                if vows.contains(where: { $0.fulfilledAtISO == nil }) {
                    Button(isZh ? (isCreatingNew ? "返回當前心願" : "+ 立新願") : (isCreatingNew ? "Active Vow" : "+ New Vow")) {
                        isCreatingNew.toggle()
                        DaimonHaptics.shared.timelineTick()
                    }
                    .font(.system(size: 11, weight: .medium))
                    .foregroundStyle(DaimonTheme.paleGold)
                }
            }
            Text(isZh ? "西盤照見卡點，東盤鎖定破局吉時" : "Grounded WOOP Contrast × True Solar Timing")
                .font(.system(size: 21, weight: .bold, design: .serif))
                .foregroundStyle(DaimonTheme.xuanPaper)
            Text(isZh
                 ? "拒絕盲目雞湯反噬：依你本命喜用五行合成專屬環境音場，區分「涵養蓄力日」與「兩小時天時破局窗」。"
                 : "Zero toxic positivity: binds your vow to your natal favorable element, 5-element procedural audio, and upcoming 2-hour strike windows.")
                .font(.system(size: 12))
                .foregroundStyle(DaimonTheme.mutedPaper)
                .lineSpacing(2)
        }
        .quietLuxuryCard(highlighted: true)
    }

    private var threeQuestionComposer: some View {
        VStack(alignment: .leading, spacing: 16) {
            Text(isZh ? "第一階 · 三問立願（60秒心鏡校準）" : "STAGE 1 · THREE-QUESTION VOW RITUAL")
                .font(.system(size: 11, weight: .semibold, design: .monospaced))
                .tracking(1.5)
                .foregroundStyle(DaimonTheme.champagneGold)

            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 8) {
                    ForEach(VowDomain.allCases) { dom in
                        Button {
                            selectedDomain = dom
                            DaimonHaptics.shared.timelineTick()
                        } label: {
                            Text("\(dom.sigil) \(isZh ? dom.labelZh : dom.labelEn)")
                                .font(.system(size: 12, weight: selectedDomain == dom ? .semibold : .regular))
                                .foregroundStyle(selectedDomain == dom ? DaimonTheme.obsidian : DaimonTheme.xuanPaper)
                                .padding(.horizontal, 12)
                                .padding(.vertical, 8)
                                .background(
                                    Capsule().fill(selectedDomain == dom ? AnyShapeStyle(DaimonTheme.goldLinearGradient) : AnyShapeStyle(DaimonTheme.obsidianRaised))
                                )
                        }
                        .buttonStyle(.plain)
                    }
                }
            }

            promptField(
                num: "01",
                title: isZh ? "所求之事 · CONCRETE DESIRE" : "CONCRETE DESIRE",
                placeholder: isZh ? "用最真實的話寫下這樁心願（具體項目、關係、數字或期限）…" : "Write this vow in your own words (names, milestones, or dates)…",
                text: $desireInput
            )

            promptField(
                num: "02",
                title: isZh ? "已成之景 · LIVED SENSORY SCENE" : "LIVED SENSORY SCENE",
                placeholder: isZh ? "當它已成真的那個清晨或夜晚，你身處哪裡？心裡鬆下了哪口氣？" : "When it is already real, where are you standing and what weight lifts?",
                text: $sensoryInput
            )

            promptField(
                num: "03",
                title: isZh ? "凌晨兩點的暗面阻力 · 2 AM SHADOW BLOCK" : "2 AM SHADOW OBSTACLE (WOOP)",
                placeholder: isZh ? "沒人看見時，你最怕哪一步卡住或落空？" : "At 2 AM when nobody is watching, which step do you fear stalling?",
                text: $shadowInput
            )

            Button {
                sealNewVow()
            } label: {
                Text(isZh ? "以真太陽時鑄刻心願靈符（首願免費試聽）" : "Cast True Solar Vow Talisman & Future Echo")
                    .font(.system(size: 14, weight: .semibold))
                    .foregroundStyle(DaimonTheme.obsidian)
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 13)
                    .background(DaimonTheme.goldLinearGradient)
                    .clipShape(RoundedRectangle(cornerRadius: 12, style: .continuous))
            }
            .buttonStyle(.plain)
            .disabled(desireInput.trimmingCharacters(in: .whitespacesAndNewlines).count < 2)
            .opacity(desireInput.trimmingCharacters(in: .whitespacesAndNewlines).count < 2 ? 0.45 : 1.0)
        }
        .quietLuxuryCard()
    }

    private func promptField(num: String, title: String, placeholder: String, text: Binding<String>) -> some View {
        VStack(alignment: .leading, spacing: 6) {
            Text("\(num) · \(title)")
                .font(.system(size: 11, weight: .semibold))
                .foregroundStyle(DaimonTheme.paleGold)
            TextField(placeholder, text: text, axis: .vertical)
                .lineLimit(2...4)
                .textFieldStyle(.plain)
                .padding(11)
                .background(RoundedRectangle(cornerRadius: 10).fill(DaimonTheme.obsidianRaised))
                .foregroundStyle(DaimonTheme.xuanPaper)
        }
    }

    private func activeVowView(vow: VowRecord) -> some View {
        let plan = vow.plan
        return VStack(alignment: .leading, spacing: 16) {
            // Talisman Seal Card
            VStack(alignment: .leading, spacing: 10) {
                HStack {
                    Text("\(vow.domain.sigil) \(isZh ? vow.domain.labelZh : vow.domain.labelEn) · \(vow.createdGanZhi)")
                        .font(.system(size: 11, weight: .semibold, design: .monospaced))
                        .foregroundStyle(DaimonTheme.champagneGold)
                    Spacer()
                    Text(plan.todayPhase == "strike"
                         ? (isZh ? "今日：天時破局日 (\(plan.todayAlignmentScore))" : "Today: Strike Window (\(plan.todayAlignmentScore))")
                         : (isZh ? "今日：涵養蓄力期 (\(plan.todayAlignmentScore))" : "Today: Gestation Phase (\(plan.todayAlignmentScore))"))
                        .font(.system(size: 11, weight: .semibold))
                        .foregroundStyle(plan.todayPhase == "strike" ? DaimonTheme.obsidian : DaimonTheme.paleGold)
                        .padding(.horizontal, 10)
                        .padding(.vertical, 4)
                        .background(
                            Capsule().fill(plan.todayPhase == "strike" ? AnyShapeStyle(DaimonTheme.goldLinearGradient) : AnyShapeStyle(DaimonTheme.obsidianRaised))
                        )
                }

                Text(vow.desire)
                    .font(.system(size: 18, weight: .bold, design: .serif))
                    .foregroundStyle(DaimonTheme.xuanPaper)

                Text(isZh ? plan.soundscapeTitleZh : plan.soundscapeTitleEn)
                    .font(.system(size: 11, design: .monospaced))
                    .foregroundStyle(DaimonTheme.mutedPaper)
            }
            .quietLuxuryCard(highlighted: true)

            // Future-Self Narrative + Audio Controls
            VStack(alignment: .leading, spacing: 12) {
                HStack {
                    Text(isZh ? "未來迴響夜聽 · FUTURE-SELF ECHO" : "FUTURE-SELF NARRATIVE ECHO")
                        .font(.system(size: 11, weight: .semibold, design: .monospaced))
                        .foregroundStyle(DaimonTheme.champagneGold)
                    Spacer()
                    if isSynthesizingCloudEcho {
                        ProgressView().tint(DaimonTheme.champagneGold).scaleEffect(0.75)
                    }
                }

                Text(isZh ? plan.futureNarrativeZh : plan.futureNarrativeEn)
                    .font(.system(size: 14, design: .serif))
                    .foregroundStyle(DaimonTheme.xuanPaper)
                    .lineSpacing(5)

                HStack(spacing: 10) {
                    Button {
                        audio.toggleAmbient(element: plan.favorableElement)
                    } label: {
                        Label(
                            audio.isAmbientPlaying
                                ? (isZh ? "停止五音場" : "Stop Soundscape")
                                : (isZh ? "播放五音聲場" : "5-Element Sound"),
                            systemImage: audio.isAmbientPlaying ? "stop.circle.fill" : "waveform"
                        )
                        .font(.system(size: 12, weight: .semibold))
                        .foregroundStyle(DaimonTheme.paleGold)
                        .padding(.vertical, 10)
                        .frame(maxWidth: .infinity)
                        .background(RoundedRectangle(cornerRadius: 10).fill(DaimonTheme.obsidianRaised))
                    }
                    .buttonStyle(.plain)

                    Button {
                        let text = (isZh ? plan.futureNarrativeZh : plan.futureNarrativeEn) + " " + (isZh ? plan.threeAffirmationsZh : plan.threeAffirmationsEn).joined(separator: " ")
                        audio.playGuardianEcho(text: text, element: plan.favorableElement, isZh: isZh)
                    } label: {
                        Label(
                            isZh ? "守護靈夜聽" : "Guardian Echo",
                            systemImage: "headphones"
                        )
                        .font(.system(size: 12, weight: .semibold))
                        .foregroundStyle(DaimonTheme.obsidian)
                        .padding(.vertical, 10)
                        .frame(maxWidth: .infinity)
                        .background(DaimonTheme.goldLinearGradient)
                        .clipShape(RoundedRectangle(cornerRadius: 10))
                    }
                    .buttonStyle(.plain)
                }
            }
            .quietLuxuryCard()

            // Own-Voice Teleprompter Imprint (ESV Neural Continuity)
            VStack(alignment: .leading, spacing: 12) {
                Text(isZh ? "本我言靈提詞刻印（本機私密混音）" : "OWN-VOICE TELEPROMPTER IMPRINT")
                    .font(.system(size: 11, weight: .semibold, design: .monospaced))
                    .foregroundStyle(DaimonTheme.champagneGold)

                let lines = isZh ? plan.threeAffirmationsZh : plan.threeAffirmationsEn
                ForEach(Array(lines.enumerated()), id: \.offset) { idx, line in
                    HStack(alignment: .top, spacing: 8) {
                        Text("0\(idx + 1)")
                            .font(.system(size: 11, weight: .bold, design: .monospaced))
                            .foregroundStyle(DaimonTheme.champagneGold)
                        Text(line)
                            .font(.system(size: 14, weight: .medium, design: .serif))
                            .foregroundStyle(DaimonTheme.paleGold)
                            .lineSpacing(3)
                    }
                }

                HStack(spacing: 10) {
                    Button {
                        audio.toggleOwnVoiceRecording(vowID: vow.id, isZh: isZh) {
                            markOwnVoiceSaved(vowID: vow.id)
                        }
                    } label: {
                        Label(
                            audio.isRecordingOwnVoice
                                ? (isZh ? "點擊完成封存" : "Tap to Seal Voice")
                                : (isZh ? "跟讀錄製本我言靈" : "Record Own Voice"),
                            systemImage: audio.isRecordingOwnVoice ? "record.circle.fill" : "mic.fill"
                        )
                        .font(.system(size: 12, weight: .semibold))
                        .foregroundStyle(audio.isRecordingOwnVoice ? DaimonTheme.obsidian : DaimonTheme.xuanPaper)
                        .padding(.vertical, 10)
                        .frame(maxWidth: .infinity)
                        .background(
                            RoundedRectangle(cornerRadius: 10)
                                .fill(audio.isRecordingOwnVoice ? AnyShapeStyle(DaimonTheme.goldLinearGradient) : AnyShapeStyle(DaimonTheme.obsidianRaised))
                        )
                    }
                    .buttonStyle(.plain)

                    if vow.hasOwnVoiceImprint || audio.hasOwnVoiceFile(vowID: vow.id) {
                        Button {
                            audio.playOwnVoiceWithSoundscape(vowID: vow.id, element: plan.favorableElement)
                        } label: {
                            Label(isZh ? "本我混音回放" : "Play My Voice", systemImage: "play.fill")
                                .font(.system(size: 12, weight: .semibold))
                                .foregroundStyle(DaimonTheme.champagneGold)
                                .padding(.vertical, 10)
                                .frame(maxWidth: .infinity)
                                .background(RoundedRectangle(cornerRadius: 10).fill(DaimonTheme.obsidianRaised))
                        }
                        .buttonStyle(.plain)
                    }
                }

                if let msg = audio.recordingStatusMessage {
                    Text(msg)
                        .font(.system(size: 11))
                        .foregroundStyle(DaimonTheme.mutedPaper)
                }
            }
            .quietLuxuryCard()

            // Next 30-Day True Solar Strike Windows + Micro-Action
            VStack(alignment: .leading, spacing: 12) {
                Text(isZh ? "未來30日天時破局吉時 · STRIKE WINDOWS" : "30-DAY TRUE SOLAR STRIKE WINDOWS")
                    .font(.system(size: 11, weight: .semibold, design: .monospaced))
                    .foregroundStyle(DaimonTheme.champagneGold)

                ForEach(plan.nextStrikeWindows) { win in
                    VStack(alignment: .leading, spacing: 4) {
                        HStack {
                            Text("\(win.dateISO) · \(win.ganZhi)")
                                .font(.system(size: 13, weight: .bold, design: .serif))
                                .foregroundStyle(DaimonTheme.paleGold)
                            Spacer()
                            Text(win.shichenSpan)
                                .font(.system(size: 11, weight: .semibold, design: .monospaced))
                                .foregroundStyle(DaimonTheme.champagneGold)
                        }
                        Text(isZh ? win.reasonZh : win.reasonEn)
                            .font(.system(size: 12))
                            .foregroundStyle(DaimonTheme.mutedPaper)
                    }
                    .padding(10)
                    .background(RoundedRectangle(cornerRadius: 10).fill(DaimonTheme.obsidianRaised))
                }

                Divider().overlay(Color.white.opacity(0.08))

                Text(isZh ? "◈ 破局五分鐘微行動：\(plan.microActionZh)" : "◈ 5-Minute Strike Micro-Action: \(plan.microActionEn)")
                    .font(.system(size: 12, weight: .medium))
                    .foregroundStyle(DaimonTheme.xuanPaper)
                    .lineSpacing(3)

                Text(isZh ? "△ 涵養避險日（\(plan.cautionWindow.dateISO) \(plan.cautionWindow.ganZhi)）：\(plan.cautionWindow.reasonZh)" : "△ Rest & Guardrail (\(plan.cautionWindow.dateISO) \(plan.cautionWindow.ganZhi)): \(plan.cautionWindow.reasonEn)")
                    .font(.system(size: 11))
                    .foregroundStyle(DaimonTheme.subtleInk)

                Button {
                    fulfillVow(vowID: vow.id)
                } label: {
                    Text(isZh ? "◈ 心願已成真 · 封印還願歸檔" : "◈ Seal Vow as Fulfilled")
                        .font(.system(size: 12, weight: .semibold))
                        .foregroundStyle(DaimonTheme.champagneGold)
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 10)
                        .overlay(RoundedRectangle(cornerRadius: 10).strokeBorder(DaimonTheme.champagneGold.opacity(0.45)))
                }
                .buttonStyle(.plain)
                .padding(.top, 4)
            }
            .quietLuxuryCard()
        }
    }

    private func fulfilledLedgerSection(items: [VowRecord]) -> some View {
        VStack(alignment: .leading, spacing: 10) {
            Text(isZh ? "應驗還願長卷 · FULFILLED VOWS" : "FULFILLED VOW ARCHIVE")
                .font(.system(size: 11, weight: .semibold, design: .monospaced))
                .foregroundStyle(DaimonTheme.champagneGold)

            ForEach(items) { item in
                HStack {
                    VStack(alignment: .leading, spacing: 3) {
                        Text(item.desire)
                            .font(.system(size: 13, weight: .semibold, design: .serif))
                            .foregroundStyle(DaimonTheme.paleGold)
                        Text("\(item.createdAtISO) (\(item.createdGanZhi)) → \(item.fulfilledAtISO ?? "") (\(item.fulfilledGanZhi ?? ""))")
                            .font(.system(size: 10, design: .monospaced))
                            .foregroundStyle(DaimonTheme.subtleInk)
                    }
                    Spacer()
                    Text(isZh ? "已應驗" : "Fulfilled")
                        .font(.system(size: 10, weight: .semibold))
                        .foregroundStyle(DaimonTheme.champagneGold)
                }
                .padding(10)
                .background(RoundedRectangle(cornerRadius: 10).fill(DaimonTheme.obsidianRaised))
            }
        }
        .quietLuxuryCard()
    }

    private func sealNewVow() {
        let trimmedDesire = desireInput.trimmingCharacters(in: .whitespacesAndNewlines)
        guard trimmedDesire.count >= 2 else { return }
        let todaySnap = DaimonSynthesisEngine.buildDailyQiSnapshot(for: chart, date: Date(), streakDays: 1)
        let plan = VowTimingEngine.buildTalisman(
            chart: chart,
            domain: selectedDomain,
            desire: trimmedDesire,
            sensoryScene: sensoryInput,
            shadowBlock: shadowInput
        )
        let record = VowRecord(
            createdAtISO: todaySnap.dateISO,
            createdGanZhi: todaySnap.dayGanZhi,
            domain: selectedDomain,
            desire: trimmedDesire,
            sensoryScene: sensoryInput,
            shadowBlock: shadowInput,
            plan: plan
        )
        vows.insert(record, at: 0)
        saveVows()
        syncActiveVowToWidget(record)
        desireInput = ""
        sensoryInput = ""
        shadowInput = ""
        isCreatingNew = false
        DaimonHaptics.shared.sanctuarySealConfirmed()

        if DaimonAPIClient.isCloudAIConsented, let topWin = plan.nextStrikeWindows.first {
            isSynthesizingCloudEcho = true
            let recID = record.id
            Task {
                if let dto = await DaimonAPIClient.shared.fetchVowFutureEcho(
                    domain: record.domain.rawValue,
                    desire: record.desire,
                    sensoryScene: record.sensoryScene,
                    shadowBlock: record.shadowBlock,
                    favorableElement: plan.favorableElement.en,
                    strikeDateISO: topWin.dateISO,
                    strikeGanZhi: topWin.ganZhi,
                    strikeSpan: topWin.shichenSpan,
                    todayPhase: plan.todayPhase,
                    isZh: isZh
                ) {
                    applyCloudEcho(vowID: recID, dto: dto)
                }
                isSynthesizingCloudEcho = false
            }
        }
    }

    private func applyCloudEcho(vowID: String, dto: DaimonAPIClient.VowSynthesisDTO) {
        guard let idx = vows.firstIndex(where: { $0.id == vowID }) else { return }
        let old = vows[idx].plan
        let nar = dto.futureNarrative ?? (isZh ? old.futureNarrativeZh : old.futureNarrativeEn)
        let aff = (dto.threeAffirmations?.count ?? 0) >= 3 ? dto.threeAffirmations! : (isZh ? old.threeAffirmationsZh : old.threeAffirmationsEn)
        let mic = dto.microAction ?? (isZh ? old.microActionZh : old.microActionEn)
        vows[idx].plan = VowTalismanPlan(
            favorableElement: old.favorableElement,
            soundscapeTitleZh: old.soundscapeTitleZh,
            soundscapeTitleEn: old.soundscapeTitleEn,
            baseFrequencyHz: old.baseFrequencyHz,
            todayPhase: old.todayPhase,
            todayAlignmentScore: old.todayAlignmentScore,
            nextStrikeWindows: old.nextStrikeWindows,
            cautionWindow: old.cautionWindow,
            futureNarrativeZh: isZh ? nar : old.futureNarrativeZh,
            futureNarrativeEn: isZh ? old.futureNarrativeEn : nar,
            threeAffirmationsZh: isZh ? aff : old.threeAffirmationsZh,
            threeAffirmationsEn: isZh ? old.threeAffirmationsEn : aff,
            microActionZh: isZh ? mic : old.microActionZh,
            microActionEn: isZh ? old.microActionEn : mic
        )
        saveVows()
        syncActiveVowToWidget(vows[idx])
    }

    private func markOwnVoiceSaved(vowID: String) {
        guard let idx = vows.firstIndex(where: { $0.id == vowID }) else { return }
        vows[idx].hasOwnVoiceImprint = true
        saveVows()
    }

    private func fulfillVow(vowID: String) {
        guard let idx = vows.firstIndex(where: { $0.id == vowID }) else { return }
        let snap = DaimonSynthesisEngine.buildDailyQiSnapshot(for: chart, date: Date(), streakDays: 1)
        vows[idx].fulfilledAtISO = snap.dateISO
        vows[idx].fulfilledGanZhi = snap.dayGanZhi
        saveVows()
        DaimonHaptics.shared.sanctuarySealConfirmed()
    }

    private func syncActiveVowToWidget(_ vow: VowRecord) {
        var snap = DaimonSynthesisEngine.buildDailyQiSnapshot(for: chart, date: Date(), streakDays: 1)
        snap.activeVowWhisperZh = vow.plan.threeAffirmationsZh.first
        snap.activeVowWhisperEn = vow.plan.threeAffirmationsEn.first
        snap.activeVowStrikeSpan = vow.plan.nextStrikeWindows.first?.shichenSpan
        if let encoded = try? JSONEncoder().encode(snap) {
            UserDefaults.standard.set(encoded, forKey: "daimon.widget.dailySnapshot")
            UserDefaults(suiteName: DaimonReleaseInfo.appGroupIdentifier)?.set(encoded, forKey: "daimon.widget.dailySnapshot")
        }
    }

    private func loadVows() {
        guard let data = UserDefaults.standard.data(forKey: Self.storageKey),
              let decoded = try? JSONDecoder().decode([VowRecord].self, from: data) else { return }
        vows = decoded
    }

    private func saveVows() {
        guard let data = try? JSONEncoder().encode(vows) else { return }
        UserDefaults.standard.set(data, forKey: Self.storageKey)
    }
}
