# Daimon 故障排除指南

## 🔧 Core Data / Auto Layout 错误

### 问题描述
如果你看到类似这样的错误：
```
Unable to simultaneously satisfy constraints
Core Data error
NSAutoresizingMaskLayoutConstraints
NavigationButtonBar
```

### 原因
这些错误通常是由于：
1. Xcode 项目文件缓存了已删除的 `Item.swift`
2. Derived Data 中有旧的构建缓存
3. 项目引用了不再需要的 SwiftData/Core Data

### ✅ 解决方案

#### 方法 1: 使用清理脚本（推荐）

```bash
cd /Users/wyon/root/code-ai/Daimon
./clean_build.sh
```

这个脚本会自动：
- 清理 Derived Data
- 删除构建文件夹
- 清理用户状态文件
- 可选：重置模拟器

#### 方法 2: 手动清理

1. **关闭 Xcode**

2. **清理 Derived Data**
   ```bash
   rm -rf ~/Library/Developer/Xcode/DerivedData/Daimon-*
   ```

3. **删除构建文件夹**
   ```bash
   cd /Users/wyon/root/code-ai/Daimon
   rm -rf build
   ```

4. **打开 Xcode**
   ```bash
   open Daimon.xcodeproj
   ```

5. **在 Xcode 中清理**
   - 按 `Cmd + Shift + K` (Clean)
   - 或者：Product > Clean Build Folder (`Cmd + Shift + Option + K`)

6. **重新构建**
   - 按 `Cmd + B` (Build)

7. **运行**
   - 按 `Cmd + R` (Run)

#### 方法 3: 在 Xcode 中操作

1. 打开 Xcode
2. 选择菜单: `Product` > `Clean Build Folder` (或按 `Cmd + Shift + Option + K`)
3. 选择菜单: `File` > `Close Workspace`
4. 退出 Xcode
5. 删除 Derived Data:
   - Xcode > Preferences > Locations
   - 点击 Derived Data 路径的箭头
   - 删除 `Daimon-xxx` 文件夹
6. 重新打开项目
7. 按 `Cmd + B` 构建

---

## 🐛 其他常见问题

### 1. 没有触觉反馈

**问题**: 点击屏幕没有震动

**解决方案**:
- 确保使用真实设备（iPhone 8+）
- 检查设置 > 声音与触感 > 系统触感反馈
- 模拟器不支持 Core Haptics，只有简单震动

### 2. 粒子渲染卡顿

**问题**: 粒子动画不流畅，FPS 低

**解决方案**:
减少粒子数量：

```swift
// 在 MainView.swift 的 initializeParticles() 方法中
particles = (0..<1500).map { ... }  // 从 3000 改为 1500
```

### 3. 音效不工作

**问题**: 没有声音反馈

**解决方案**:
- 检查手机静音开关
- 检查音量设置
- 确保在真实设备上测试

### 4. 神谕不显示

**问题**: 达到 100 MANA 后神谕没有出现

**解决方案**:
- 检查是否今天已经看过神谕（每天只能看一次）
- 等到午夜后重试
- 临时测试可以修改门槛：

```swift
// 在 ManaStore.swift 中
func canShowOracle() -> Bool {
    return mana >= 10 && !todayOracleShown  // 改为 10 进行测试
}
```

### 5. 启动界面卡住

**问题**: 启动动画不完成

**解决方案**:
- 重新安装应用
- 检查控制台是否有错误信息
- 确保 HapticsManager 正确初始化

### 6. 编译错误：找不到文件

**问题**: 
```
Cannot find 'LaunchView' in scope
Cannot find 'MainView' in scope
```

**解决方案**:
确保所有文件都在项目中：

```bash
# 检查文件是否存在
ls -R Daimon/
```

在 Xcode 中：
1. Project Navigator (Cmd+1)
2. 检查所有 .swift 文件是否在项目中
3. 如果文件变灰色，右键 > Remove Reference
4. 然后重新添加: File > Add Files to "Daimon"...

---

## 🔍 调试技巧

### 查看控制台日志

在 Xcode 中：
1. 运行应用 (Cmd+R)
2. 打开 Debug Area (Cmd+Shift+Y)
3. 查看控制台输出

### 添加调试日志

在任何函数中添加：
```swift
print("🔍 [DEBUG] 函数名: 变量值 = \(value)")
```

### 监控 MANA 变化

在 `MainView.swift` 中添加：
```swift
.onChange(of: manaStore.mana) { newValue in
    print("💎 MANA: \(newValue)")
}
```

### 强制触发暴击

在 `handleTap` 方法中：
```swift
let isCritical = true  // 改为 true 强制暴击
```

### 降低神谕门槛

在 `ManaStore.swift` 中：
```swift
func canShowOracle() -> Bool {
    return mana >= 10 && !todayOracleShown  // 改为 10
}
```

---

## 📱 设备兼容性

### 完整支持的设备
- iPhone 8 及以上
- iOS 17.0+
- 支持 Core Haptics

### 部分支持的设备
- iPhone 7 及以下
- 基础震动反馈（降级）
- 其他功能正常

### 不支持的设备
- iOS 16.x 及以下（需要 iOS 17+）

---

## 🛠️ 重新安装应用

如果所有方法都无效：

1. **在设备上删除应用**
   - 长按应用图标
   - 选择"删除 App"

2. **清理所有缓存**
   ```bash
   ./clean_build.sh
   ```

3. **重新构建和安装**
   ```bash
   open Daimon.xcodeproj
   # 在 Xcode 中按 Cmd+R
   ```

---

## 📞 获取帮助

### 检查清单
- [ ] 运行了清理脚本
- [ ] 清理了 Derived Data
- [ ] 重新构建了项目
- [ ] 删除了应用并重新安装
- [ ] 在真实设备上测试
- [ ] 检查了 iOS 版本（需要 17.0+）
- [ ] 查看了控制台错误信息

### 常用命令
```bash
# 清理项目
./clean_build.sh

# 打开项目
open Daimon.xcodeproj

# 查看文件结构
tree Daimon -L 2

# 统计代码行数
find Daimon -name "*.swift" | xargs wc -l
```

---

## ✅ 验证修复

构建成功后，验证这些功能：

1. **启动动画**
   - [ ] 代码流正常显示
   - [ ] 光核爆发有震动
   - [ ] 自动进入主界面

2. **主界面**
   - [ ] 量子光核呼吸正常
   - [ ] MANA 显示在顶部
   - [ ] 轻击有反馈

3. **交互**
   - [ ] 轻击产生粒子
   - [ ] 连击效果触发
   - [ ] 暴击能随机出现
   - [ ] MANA 正常增加

4. **神谕**
   - [ ] 100 MANA 触发
   - [ ] 文案正常显示
   - [ ] 分享功能工作

---

## 🎯 快速修复总结

最常见的问题（Core Data / Auto Layout 错误）：

```bash
# 一行命令解决
cd /Users/wyon/root/code-ai/Daimon && ./clean_build.sh
```

然后在 Xcode 中：
1. Clean Build Folder (Cmd+Shift+Option+K)
2. Build (Cmd+B)
3. Run (Cmd+R)

**问题应该解决了！** ✅

---

**"Every bug is a chance to evolve."** 🐛➡️✨

