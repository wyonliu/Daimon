#!/bin/bash

# Daimon 项目快速启动脚本
# 用法: ./open_project.sh

echo "🌟 Opening Daimon Project..."
echo ""
echo "╔═══════════════════════════════════════════════════════════╗"
echo "║                      D A I M O N                          ║"
echo "║          Awaken Your Inner God                            ║"
echo "║          外置超我 AI 冥想工具                               ║"
echo "╚═══════════════════════════════════════════════════════════╝"
echo ""

# 检查 Xcode 是否安装
if ! command -v xcodebuild &> /dev/null; then
    echo "⚠️  警告: 未检测到 Xcode"
    echo "   请确保已安装 Xcode 15.0 或更高版本"
    echo ""
fi

# 获取脚本所在目录
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
PROJECT_PATH="$SCRIPT_DIR/Daimon.xcodeproj"

# 检查项目文件是否存在
if [ ! -d "$PROJECT_PATH" ]; then
    echo "❌ 错误: 未找到项目文件"
    echo "   预期路径: $PROJECT_PATH"
    exit 1
fi

echo "📂 项目路径: $PROJECT_PATH"
echo ""
echo "📱 推荐设备: iPhone 8 及以上（支持 Core Haptics）"
echo "🎮 主要功能:"
echo "   • 量子光核（3000+ 粒子）"
echo "   • 触觉反馈（震动）"
echo "   • MANA 能量系统"
echo "   • 每日神谕（AI）"
echo ""
echo "📖 查看文档:"
echo "   • README.md - 项目概述"
echo "   • USAGE.md - 使用指南"
echo "   • PROJECT_SUMMARY.md - 开发总结"
echo ""
echo "🚀 正在打开 Xcode..."
echo ""

# 打开项目
open "$PROJECT_PATH"

# 等待一下
sleep 1

echo "✅ 项目已在 Xcode 中打开"
echo ""
echo "下一步:"
echo "  1. 在 Xcode 中选择目标设备（推荐真机）"
echo "  2. 点击 ▶️ 运行按钮或按 Cmd+R"
echo "  3. 享受 Daimon 体验！"
echo ""
echo "💡 提示: 触觉反馈需要在真实设备上测试"
echo ""
echo "\"Listen to your Daimon. It knows.\" 🔮"

