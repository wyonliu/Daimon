//
//  ManaStore.swift
//  Daimon
//
//  MANA能量系统管理器
//

import Foundation
import Combine

class ManaStore: ObservableObject {
    @Published var mana: Int = 0
    @Published var todayOracleShown: Bool = false
    
    private let userDefaults = UserDefaults.standard
    private let manaKey = "daimon_mana"
    private let lastOracleDateKey = "daimon_last_oracle_date"
    
    init() {
        loadMana()
        checkOracleStatus()
    }
    
    func addMana(amount: Int = 1) {
        mana += amount
        saveMana()
    }
    
    func canShowOracle() -> Bool {
        return mana >= 100 && !todayOracleShown
    }
    
    func markOracleShown() {
        todayOracleShown = true
        let today = Date()
        userDefaults.set(today, forKey: lastOracleDateKey)
    }
    
    private func loadMana() {
        mana = userDefaults.integer(forKey: manaKey)
    }
    
    private func saveMana() {
        userDefaults.set(mana, forKey: manaKey)
    }
    
    private func checkOracleStatus() {
        if let lastDate = userDefaults.object(forKey: lastOracleDateKey) as? Date {
            let calendar = Calendar.current
            todayOracleShown = calendar.isDateInToday(lastDate)
        }
    }
    
    func resetDailyOracle() {
        todayOracleShown = false
    }
}

