# Daimon 快速开始指南 🚀

## 一分钟启动

### 方法 1: 使用脚本（推荐）

```bash
cd /Users/wyon/.cursor/worktrees/Daimon/ijg
./open_project.sh
```

### 方法 2: 直接打开

```bash
open /Users/wyon/.cursor/worktrees/Daimon/ijg/Daimon.xcodeproj
```

### 方法 3: 使用 Finder

1. 打开访达
2. 导航至 `/Users/wyon/.cursor/worktrees/Daimon/ijg`
3. 双击 `Daimon.xcodeproj`

---

## 在 Xcode 中运行

### 步骤 1: 选择设备
- **推荐**: iPhone（真机）
  - 需要 iPhone 8 及以上
  - 完整的触觉反馈体验
- **备选**: iPhone 模拟器
  - 触觉会降级
  - 适合快速测试

### 步骤 2: 运行
- 点击 ▶️ 按钮
- 或按 `Cmd + R`

### 步骤 3: 体验
1. 观看启动动画（约 3 秒）
2. 进入主界面
3. 轻击屏幕，感受反馈
4. 积累 100 MANA
5. 获得今日神谕

---

## 核心交互

### 基础操作

| 操作 | 效果 | MANA |
|------|------|------|
| 轻击 | 震动 + 音效 + 粒子 | +1 |
| 连击 | 更强震动 + 颜色变化 | +2 |
| 暴击 | 屏幕闪烁 + 极强震动 | +10 |
| 长按 | 持续震动 + 能量提升 | +0 |

### 目标
- 积累 **100 MANA** 
- 解锁 **每日神谕**
- 分享到社交平台

---

## 预期体验

### 启动时（3 秒）
```
Loading Fluctlight modules... OK
Syncing Neural Link... OK
Daimon System Online.
[光核爆发 + 重低音震动]
```

### 主界面
- 呼吸的白色光核（3000+ 粒子）
- 顶部显示 MANA 数值
- 全黑背景，极简设计

### 交互时
- 触点产生青色光粒团
- 粒子流向光核
- 光核收缩反弹
- 手机震动 + 音效
- MANA 数字滚动

### 神谕时
- 界面变暗
- 出现神秘文案
- 可以分享图片

---

## 常见问题速查

### Q: 没有震动？
**A**: 检查设置 > 声音与触感 > 系统触感反馈

### Q: 性能卡顿？
**A**: 粒子数太多，可以减少到 1500 个
```swift
// MainView.swift, line ~170
particles = (0..<1500).map { ... }  // 原来是 3000
```

### Q: 想关闭音效？
**A**: 将手机调至静音模式

### Q: 暴击触发不了？
**A**: 暴击概率是 1%，需要多点几次（平均 100 次触发 1 次）

---

## 文件速查

### 📱 主要代码文件

| 文件 | 作用 | 位置 |
|------|------|------|
| `DaimonApp.swift` | 应用入口 | `/Daimon/` |
| `ContentView.swift` | 主容器 | `/Daimon/` |
| `LaunchView.swift` | 启动动画 | `/Daimon/Views/` |
| `MainView.swift` | 主界面交互 | `/Daimon/Views/` |
| `OracleView.swift` | 神谕界面 | `/Daimon/Views/` |
| `FluctlightCore.swift` | 光核渲染 | `/Daimon/Views/ParticleSystem/` |
| `ManaStore.swift` | MANA 管理 | `/Daimon/Models/` |
| `HapticsManager.swift` | 触觉反馈 | `/Daimon/Services/` |

### 📚 文档文件

| 文件 | 内容 |
|------|------|
| `README.md` | 项目概述、技术架构 |
| `USAGE.md` | 详细使用指南 |
| `PROJECT_SUMMARY.md` | 开发总结、完成情况 |
| `QUICKSTART.md` | 本文档 |
| `CHANGELOG.md` | 版本历史 |

---

## 调试技巧

### 打印 MANA 值
```swift
// 在 MainView.swift 中添加
.onChange(of: manaStore.mana) { newValue in
    print("MANA: \(newValue)")
}
```

### 触发暴击测试
```swift
// 在 MainView.swift 的 handleTap 方法中
let isCritical = true  // 改为 true 强制触发
```

### 降低神谕门槛
```swift
// 在 ManaStore.swift 中
func canShowOracle() -> Bool {
    return mana >= 10 && !todayOracleShown  // 改为 10
}
```

---

## 性能优化建议

### 如果掉帧
1. 减少粒子数量（3000 → 1500）
2. 降低 Timer 更新频率（0.016 → 0.033）
3. 减少 blur 半径

### 如果内存高
1. 限制 ManaParticle 数量
2. 及时移除完成的粒子
3. 优化粒子对象池

---

## 快速命令

```bash
# 打开项目
./open_project.sh

# 或
open Daimon.xcodeproj

# 查看项目结构
tree Daimon -L 2

# 查看代码行数
find Daimon -name "*.swift" | xargs wc -l
```

---

## 下一步建议

### 体验流程
1. ✅ 启动应用
2. ✅ 轻击 10 次，感受反馈
3. ✅ 尝试快速连击
4. ✅ 积累 100 MANA
5. ✅ 查看神谕
6. ✅ 分享神谕

### 自定义
1. 修改粒子数量
2. 调整颜色主题
3. 添加自定义音效
4. 扩展神谕文案
5. 集成真实 AI

### 分享
1. 截图启动动画
2. 录制交互视频
3. 分享神谕图片
4. 写使用体验

---

## 技术支持

### 查看日志
- Xcode Console 查看 print 输出
- 查看 Haptics 引擎状态
- 监控性能指标

### 常用快捷键
- `Cmd + R` - 运行
- `Cmd + .` - 停止
- `Cmd + B` - 构建
- `Cmd + Shift + K` - 清理

---

## 项目状态

✅ **开发完成** - 可以直接运行  
✅ **功能完整** - 所有核心功能已实现  
✅ **文档完善** - 5 个详细文档  
✅ **代码质量** - 无 Linter 错误  

---

## 一句话总结

**打开 Xcode → 选择设备 → 点击运行 → 开始点击屏幕 → 感受 Daimon**

---

**"Your journey begins with a single tap."** 🌟

---

## 快速链接

- [完整文档](README.md)
- [使用指南](USAGE.md)
- [开发总结](PROJECT_SUMMARY.md)
- [版本历史](CHANGELOG.md)

**立即开始**: `./open_project.sh` 🚀

