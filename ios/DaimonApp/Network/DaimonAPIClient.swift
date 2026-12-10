import Foundation
import DaimonCore

public actor DaimonAPIClient {
    public static let shared = DaimonAPIClient()
    public static let cloudAIConsentKey = "daimon.cloudAIConsent.v1"

    private let baseURL = URL(string: "https://daimon.quest")!
    private let session: URLSession

    public init() {
        let config = URLSessionConfiguration.default
        config.timeoutIntervalForRequest = 14
        config.timeoutIntervalForResource = 25
        self.session = URLSession(configuration: config)
    }

    public nonisolated static var isCloudAIConsented: Bool {
        UserDefaults.standard.bool(forKey: cloudAIConsentKey)
    }

    public struct OracleResponseDTO: Decodable, Sendable {
        public let bespokeCounsel: String?
    }

    public struct VowSynthesisDTO: Decodable, Sendable {
        public let futureNarrative: String?
        public let threeAffirmations: [String]?
        public let microAction: String?
    }

    public func fetchBespokeOracleCounsel(
        year: Int,
        month: Int,
        day: Int,
        hour: Int?,
        isFemale: Bool,
        question: String,
        isZh: Bool,
        uncutMode: Bool
    ) async -> String? {
        guard Self.isCloudAIConsented else { return nil }
        let trimmed = question.trimmingCharacters(in: .whitespacesAndNewlines)
        guard trimmed.count >= 3 else { return nil }

        var request = URLRequest(url: baseURL.appendingPathComponent("/api/oracle"))
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.setValue("https://daimon.quest", forHTTPHeaderField: "Origin")

        var payload: [String: Any] = [
            "year": year,
            "month": month,
            "day": day,
            "gender": isFemale ? "female" : "male",
            "question": trimmed,
            "locale": isZh ? "zh-TW" : "en",
            "voiceTone": uncutMode ? "uncut" : "sanctuary"
        ]
        if let h = hour {
            payload["hour"] = h
        }

        do {
            request.httpBody = try JSONSerialization.data(withJSONObject: payload)
            let (data, response) = try await session.data(for: request)
            guard let http = response as? HTTPURLResponse, (200...299).contains(http.statusCode) else {
                return nil
            }
            let decoded = try JSONDecoder().decode(OracleResponseDTO.self, from: data)
            return decoded.bespokeCounsel
        } catch {
            return nil
        }
    }

    public func fetchVowFutureEcho(
        domain: String,
        desire: String,
        sensoryScene: String,
        shadowBlock: String,
        favorableElement: String,
        strikeDateISO: String,
        strikeGanZhi: String,
        strikeSpan: String,
        todayPhase: String,
        isZh: Bool
    ) async -> VowSynthesisDTO? {
        guard Self.isCloudAIConsented else { return nil }
        var request = URLRequest(url: baseURL.appendingPathComponent("/api/vows/synthesize"))
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.setValue("https://daimon.quest", forHTTPHeaderField: "Origin")

        let payload: [String: Any] = [
            "domain": domain,
            "desire": desire,
            "sensoryScene": sensoryScene,
            "shadowBlock": shadowBlock,
            "favorableElement": favorableElement,
            "strikeDateISO": strikeDateISO,
            "strikeGanZhi": strikeGanZhi,
            "strikeSpan": strikeSpan,
            "todayPhase": todayPhase,
            "locale": isZh ? "zh-TW" : "en"
        ]

        do {
            request.httpBody = try JSONSerialization.data(withJSONObject: payload)
            let (data, response) = try await session.data(for: request)
            guard let http = response as? HTTPURLResponse, (200...299).contains(http.statusCode) else {
                return nil
            }
            return try JSONDecoder().decode(VowSynthesisDTO.self, from: data)
        } catch {
            return nil
        }
    }

    public func fetchDaimonChatReply(
        baziSummary: String,
        westernSummary: String,
        userQuestion: String,
        isZh: Bool,
        uncutMode: Bool
    ) async -> String? {
        guard Self.isCloudAIConsented else { return nil }
        var request = URLRequest(url: baseURL.appendingPathComponent("/api/chat"))
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.setValue("https://daimon.quest", forHTTPHeaderField: "Origin")

        let payload: [String: Any] = [
            "baziText": baziSummary,
            "zodiacText": westernSummary,
            "isInitial": userQuestion.isEmpty,
            "messages": userQuestion.isEmpty ? [] : [["role": "user", "content": userQuestion]],
            "locale": isZh ? "zh-TW" : "en",
            "voiceTone": uncutMode ? "uncut" : "sanctuary"
        ]

        do {
            request.httpBody = try JSONSerialization.data(withJSONObject: payload)
            let (data, response) = try await session.data(for: request)
            guard let http = response as? HTTPURLResponse, (200...299).contains(http.statusCode),
                  let raw = String(data: data, encoding: .utf8) else {
                return nil
            }
            var accumulated = ""
            for line in raw.components(separatedBy: "\n") {
                let trimmed = line.trimmingCharacters(in: .whitespacesAndNewlines)
                guard trimmed.hasPrefix("data: ") else { continue }
                let jsonSlice = String(trimmed.dropFirst(6))
                if jsonSlice == "[DONE]" { break }
                if let chunkData = jsonSlice.data(using: .utf8),
                   let obj = try? JSONSerialization.jsonObject(with: chunkData) as? [String: Any],
                   let text = obj["text"] as? String {
                    accumulated += text
                }
            }
            return accumulated.isEmpty ? nil : accumulated
        } catch {
            return nil
        }
    }
}
