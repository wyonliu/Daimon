import SwiftUI
import DaimonCore

@main
struct DaimonApp: App {
    @State private var profile: UserBirthProfile?
    @State private var isZh: Bool = false
    @State private var selectedTab: Int = 0
    @State private var deepLinkedBondMode: BondRelationshipMode = .romantic

    private let profileStorageKey = "daimon.userBirthProfile.v090"

    var body: some Scene {
        WindowGroup {
            Group {
                if profile != nil {
                    RootSanctuaryTabView(
                        profile: $profile,
                        isZh: $isZh,
                        selectedTab: $selectedTab,
                        deepLinkedBondMode: $deepLinkedBondMode
                    )
                } else {
                    ThresholdAwakeningFlowView(isZh: $isZh) { newProfile in
                        saveProfile(newProfile)
                        profile = newProfile
                    }
                }
            }
            .onAppear {
                loadSavedProfile()
            }
            .onOpenURL { url in
                handleIncomingURL(url)
            }
        }
    }

    private func loadSavedProfile() {
        guard let data = UserDefaults.standard.data(forKey: profileStorageKey),
              let decoded = try? JSONDecoder().decode(UserBirthProfile.self, from: data) else {
            return
        }
        profile = decoded
    }

    private func saveProfile(_ prof: UserBirthProfile) {
        guard let encoded = try? JSONEncoder().encode(prof) else { return }
        UserDefaults.standard.set(encoded, forKey: profileStorageKey)
    }

    /// Handles `daimon://bond?mode=cofounder&invite=...` and Universal Links from `https://daimon.quest/bond`
    private func handleIncomingURL(_ url: URL) {
        let isCustomBond = url.scheme == "daimon" && url.host == "bond"
        let isUniversalBond = url.host == "daimon.quest" && url.path.hasPrefix("/bond")
        guard isCustomBond || isUniversalBond else { return }

        if let comps = URLComponents(url: url, resolvingAgainstBaseURL: false),
           let modeStr = comps.queryItems?.first(where: { $0.name == "mode" })?.value,
           let parsedMode = BondRelationshipMode(rawValue: modeStr) {
            deepLinkedBondMode = parsedMode
        }
        selectedTab = 2 // Jump straight to Dual Bond tab
    }
}
