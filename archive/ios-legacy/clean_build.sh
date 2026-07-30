#!/bin/bash

# Daimon 清理构建脚本
# 用于解决 Core Data 和 Auto Layout 错误

echo "🧹 清理 Daimon 项目..."
echo ""

# 获取脚本所在目录
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"

echo "📂 项目路径: $SCRIPT_DIR"
echo ""

# 1. 清理 Derived Data
echo "1️⃣  清理 Derived Data..."
rm -rf ~/Library/Developer/Xcode/DerivedData/Daimon-*
echo "   ✅ Derived Data 已清理"
echo ""

# 2. 清理构建文件夹
echo "2️⃣  清理构建文件夹..."
if [ -d "$SCRIPT_DIR/build" ]; then
    rm -rf "$SCRIPT_DIR/build"
    echo "   ✅ build/ 已删除"
else
    echo "   ℹ️  build/ 不存在"
fi
echo ""

# 3. 清理 .xcuserstate
echo "3️⃣  清理用户状态..."
find "$SCRIPT_DIR" -name "*.xcuserstate" -delete
echo "   ✅ xcuserstate 文件已清理"
echo ""

# 4. 清理模拟器数据（可选）
echo "4️⃣  重置模拟器（可选）..."
read -p "   是否重置 iOS 模拟器？(y/N): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    xcrun simctl erase all
    echo "   ✅ 模拟器已重置"
else
    echo "   ⏭️  跳过模拟器重置"
fi
echo ""

echo "🎉 清理完成！"
echo ""
echo "下一步:"
echo "  1. 打开 Xcode: open Daimon.xcodeproj"
echo "  2. 按 Cmd+Shift+K 清理项目"
echo "  3. 按 Cmd+B 重新构建"
echo "  4. 按 Cmd+R 运行"
echo ""
echo "💡 提示: 如果还有错误，在 Xcode 中选择 Product > Clean Build Folder (Cmd+Shift+Option+K)"

