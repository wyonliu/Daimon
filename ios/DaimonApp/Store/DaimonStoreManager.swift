import Foundation
import StoreKit
import DaimonCore

@MainActor
public final class DaimonStoreManager: ObservableObject {
    public static let shared = DaimonStoreManager()

    @Published public private(set) var productsByID: [String: Product] = [:]
    @Published public private(set) var purchasedProductIDs: Set<String> = []
    @Published public private(set) var isSanctuaryMember: Bool = false
    @Published public private(set) var isLoading: Bool = false
    @Published public private(set) var hasAttemptedLoad: Bool = false
    @Published public var lastErrorMessage: String?

    private static let legacyMonthlyID = "com.moreal.Daimon.member.month"
    private static let legacyYearlyID = "com.moreal.Daimon.member.year"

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

    public var isStoreCatalogAvailable: Bool {
        !productsByID.isEmpty
    }

    public func loadProducts() async {
        isLoading = true
        defer {
            isLoading = false
            hasAttemptedLoad = true
        }
        var ids = DaimonProductSKU.catalog.map(\.storeKitProductID)
        ids.append(contentsOf: [Self.legacyMonthlyID, Self.legacyYearlyID])
        do {
            let storeProducts = try await Product.products(for: ids)
            var map: [String: Product] = [:]
            for p in storeProducts {
                map[p.id] = p
            }
            productsByID = map
            await refreshEntitlements()
        } catch {
            await refreshEntitlements()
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
            || active.contains(Self.legacyYearlyID)
            || active.contains(Self.legacyMonthlyID)
    }

    public func resolvedProduct(for sku: DaimonProductSKU) -> Product? {
        if let direct = productsByID[sku.storeKitProductID] {
            return direct
        }
        if sku.id == "sanctuary-month" {
            return productsByID[Self.legacyMonthlyID]
        }
        if sku.id == "sanctuary-year" {
            return productsByID[Self.legacyYearlyID]
        }
        return nil
    }

    /// Guideline 2.1(b) safeguard: if StoreKit catalog returns 0 live products (e.g. Paid Apps propagation window or offline),
    /// grant complimentary Founding Sanctuary access rather than rendering dead purchase buttons.
    public func hasUnlocked(skuID: String) -> Bool {
        if isSanctuaryMember { return true }
        if !isStoreCatalogAvailable { return true }
        guard let sku = DaimonProductSKU.catalog.first(where: { $0.id == skuID }) else { return false }
        if resolvedProduct(for: sku) == nil { return true }
        return purchasedProductIDs.contains(sku.storeKitProductID)
    }

    public func purchase(sku: DaimonProductSKU) async -> Bool {
        guard let product = resolvedProduct(for: sku) else {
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
