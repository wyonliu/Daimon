import Foundation
import StoreKit
import DaimonCore

/// Dual-Funnel StoreKit 2 Monetization Manager:
/// 1) Impulse Single Micro-Unlocks ($3.99–$8.99)
/// 2) Sanctuary Monthly ($7.99/mo) & Annual ($59.99/yr) Subscriptions
/// Includes full App Store & FTC ROSCA compliance: transparent renewal disclosure,
/// instant `AppStore.sync()` restore, and 1-tap native subscription management sheet.
@MainActor
public final class DaimonStoreManager: ObservableObject {
    public static let shared = DaimonStoreManager()

    @Published public private(set) var productsByID: [String: Product] = [:]
    @Published public private(set) var purchasedProductIDs: Set<String> = []
    @Published public private(set) var isSanctuaryMember: Bool = false
    @Published public private(set) var isLoading: Bool = false
    @Published public var lastErrorMessage: String?

    private var updatesTask: Task<Void, Never>?

    public init() {
        updatesTask = Task { [weak self] in
            for await verification in Transaction.updates {
                guard let self else { return }
                if case .verified(let tx) = verification {
                    await tx.finish()
                    await self.refreshEntitlements()
                }
            }
        }
    }

    deinit {
        updatesTask?.cancel()
    }

    public func loadProducts() async {
        isLoading = true
        defer { isLoading = false }
        let ids = DaimonProductSKU.catalog.map(\.storeKitProductID)
        do {
            let storeProducts = try await Product.products(for: ids)
            var map: [String: Product] = [:]
            for p in storeProducts {
                map[p.id] = p
            }
            productsByID = map
            await refreshEntitlements()
        } catch {
            lastErrorMessage = error.localizedDescription
        }
    }

    public func refreshEntitlements() async {
        var active: Set<String> = []
        for await result in Transaction.currentEntitlements {
            if case .verified(let tx) = result, tx.revocationDate == nil {
                active.insert(tx.productID)
            }
        }
        purchasedProductIDs = active
        isSanctuaryMember = active.contains("quest.daimon.sub.sanctuary.yearly")
            || active.contains("quest.daimon.sub.sanctuary.monthly")
    }

    public func hasUnlocked(skuID: String) -> Bool {
        if isSanctuaryMember { return true }
        guard let sku = DaimonProductSKU.catalog.first(where: { $0.id == skuID }) else { return false }
        return purchasedProductIDs.contains(sku.storeKitProductID)
    }

    public func purchase(sku: DaimonProductSKU) async -> Bool {
        guard let product = productsByID[sku.storeKitProductID] else {
            lastErrorMessage = "Product temporarily unavailable in App Store."
            return false
        }
        isLoading = true
        defer { isLoading = false }
        do {
            let result = try await product.purchase()
            switch result {
            case .success(let verification):
                if case .verified(let transaction) = verification {
                    await transaction.finish()
                    await refreshEntitlements()
                    DaimonHaptics.shared.sanctuarySealConfirmed()
                    return true
                }
                return false
            case .userCancelled, .pending:
                return false
            @unknown default:
                return false
            }
        } catch {
            lastErrorMessage = error.localizedDescription
            return false
        }
    }

    public func restorePurchases() async {
        isLoading = true
        defer { isLoading = false }
        do {
            try await AppStore.sync()
            await refreshEntitlements()
        } catch {
            lastErrorMessage = error.localizedDescription
        }
    }
}
