# Highlight Selected Word

VS Code / Windsurf 插件，高亮选中的单词，类似 Vim 的 `*` 功能。

## 功能特性

- **自动高亮**：鼠标选中单词时，自动高亮文档中所有匹配的单词
- **自动取消**：选中其他单词或点击空白处时，自动取消之前的高亮
- **整词匹配**：默认只匹配完整单词（可通过配置关闭）
- **大小写敏感**：可选是否区分大小写
- **主题自适应**：自动根据 Dark/Light 主题选择合适的高亮颜色
- **固定前景色**：使用黑色文字确保在各种背景下都能清晰阅读
- **自定义样式**：可自定义高亮颜色、边框和文字颜色

## 安装方法

### 方式一：一键安装（推荐）

```bash
# 进入项目目录
./install.sh
```

此脚本会自动：
1. 安装依赖
2. 编译 TypeScript
3. 打包扩展
4. 安装到 VS Code 和 Windsurf（如果已安装）

### 方式二：手动安装

1. 克隆或下载此项目
2. 进入项目目录安装依赖并编译：
   ```bash
   cd vscode-highlight-word
   npm install
   npm run compile
   ```
3. 在 VS Code/Windsurf 中按 `Cmd+Shift+P` (Mac) 或 `Ctrl+Shift+P` (Windows/Linux)
4. 输入并选择 `Extensions: Install from VSIX...`
5. 选择生成的 `highlight-selected-word-1.0.0.vsix` 文件（或使用命令行方式）

### 方式三：命令行安装

```bash
# 打包插件
npx vsce package --no-dependencies

# 在 VS Code 中安装
code --install-extension highlight-selected-word-1.0.0.vsix

# 或在 Windsurf 中安装
windsurf --install-extension highlight-selected-word-1.0.0.vsix
```

## 卸载方法

```bash
./uninstall.sh
```

此脚本会从 VS Code 和 Windsurf 中卸载扩展，并清理生成的文件。

## 使用方法

### 基本用法

1. **选中单词**：鼠标双击或拖动选中任意单词
2. **自动高亮**：文档中所有相同的单词会被黄色高亮
3. **取消高亮**：点击其他地方或选中其他单词，自动取消之前的高亮

### 快捷键

| 快捷键 | 命令 | 说明 |
|--------|------|------|
| `Ctrl+Shift+H` | Toggle Highlight | 切换当前单词的高亮状态 |
| `Escape` | Clear Highlight | 清除所有高亮 |
| `Ctrl+Shift+*` | Highlight Word Under Cursor | 高亮光标下的单词（Vim * 风格）|

### 配置选项

在 `settings.json` 中添加配置：

```json
{
  "highlightSelectedWord.enabled": true,              // 启用高亮功能
  "highlightSelectedWord.darkBackgroundColor": "#00F70066",   // Dark主题背景色（RAL 6038 荧光绿 40%透明度）
  "highlightSelectedWord.darkForegroundColor": "#333333",     // Dark主题文字颜色（PANTONE 425 C 炭灰）
  "highlightSelectedWord.lightBackgroundColor": "#009CDE4D",  // Light主题背景色（PANTONE 2925 C 亮蓝 30%透明度）
  "highlightSelectedWord.lightForegroundColor": "#4A4A4A",    // Light主题文字颜色（PANTONE Cool Gray 11 C）
  "highlightSelectedWord.borderColor": "",                    // 边框颜色（为空时与背景色一致）
  "highlightSelectedWord.wholeWord": true,                    // 仅匹配完整单词
  "highlightSelectedWord.caseSensitive": false                // 不区分大小写
}
```

**HEX格式说明：**
- 格式：`#RRGGBBAA`（红绿蓝透明度）
- 透明度：`00`=完全透明, `66`=40%, `80`=50%, `99`=60%, `FF`=完全不透明
- 示例：`#00F70066` = 荧光绿 + 40%透明度

**配置说明：**

| 配置项 | 类型 | 默认值 | 说明 |
|--------|------|--------|------|
| `enabled` | boolean | `true` | 是否启用高亮功能 |
| `darkBackgroundColor` | string | `#00F70066` | Dark主题背景色（RAL 6038 荧光绿 40%透明度） |
| `darkForegroundColor` | string | `#333333` | Dark主题文字颜色（PANTONE 425 C 炭灰） |
| `lightBackgroundColor` | string | `#009CDE4D` | Light主题背景色（PANTONE 2925 C 亮蓝 30%透明度） |
| `lightForegroundColor` | string | `#4A4A4A` | Light主题文字颜色（PANTONE Cool Gray 11 C） |
| `borderColor` | string | `""` | 边框颜色，为空时自动与背景色一致 |
| `wholeWord` | boolean | `true` | 是否仅匹配完整单词 |
| `caseSensitive` | boolean | `false` | 是否区分大小写 |

**注意**：
- 如果不设置颜色配置，插件会自动根据当前主题（Dark/Light）选择合适的高亮颜色
- `borderColor` 为空字符串时，会自动使用与背景色相同的颜色作为边框

### 主题自适应颜色

插件内置了针对不同主题优化的颜色方案，使用 Pantone 和 RAL 标准色卡：

| 主题类型 | 背景色(HEX+透明度) | 色号 | 文字颜色 | 色号 |
|---------|-------------------|------|---------|------|
| Dark | `#00F70066` | **RAL 6038 荧光绿 40%** | `#333333` | **PANTONE 425 C 炭灰** |
| Light | `#009CDE4D` | **PANTONE 2925 C 亮蓝 30%** | `#4A4A4A` | **PANTONE Cool Gray 11 C 深灰** |

### 自定义颜色示例

#### 示例1：Dark主题使用黄绿色，Light主题使用天蓝色
```json
{
  "highlightSelectedWord.darkBackgroundColor": "rgba(173, 255, 47, 0.5)",
  "highlightSelectedWord.darkForegroundColor": "#000000",
  "highlightSelectedWord.lightBackgroundColor": "rgba(135, 206, 235, 0.4)",
  "highlightSelectedWord.lightForegroundColor": "#000000"
}
```

#### 示例2：使用统一的边框颜色
```json
{
  "highlightSelectedWord.darkBackgroundColor": "rgba(255, 165, 0, 0.4)",
  "highlightSelectedWord.lightBackgroundColor": "rgba(255, 215, 0, 0.3)",
  "highlightSelectedWord.borderColor": "rgba(255, 140, 0, 0.6)"  // 统一使用深橙色边框
}
```

#### 示例3：为不同主题设置对比度更高的颜色
```json
{
  "highlightSelectedWord.darkBackgroundColor": "rgba(255, 255, 0, 0.6)",   // Dark主题：亮黄色
  "highlightSelectedWord.darkForegroundColor": "#000000",
  "highlightSelectedWord.lightBackgroundColor": "rgba(30, 144, 255, 0.4)", // Light主题：道奇蓝
  "highlightSelectedWord.lightForegroundColor": "#000000",
  "highlightSelectedWord.borderColor": "rgba(0, 0, 0, 0.2)"               // 统一使用半透明黑色边框
}
```

## 与类似插件的区别

| 功能 | 本插件 | Highlight | Intellicode |
|------|--------|-----------|-------------|
| 自动高亮选中词 | ✅ | 需配置 | ❌ |
| 自动取消高亮 | ✅ | ❌ | ❌ |
| 主题自适应颜色 | ✅ | ❌ | ❌ |
| 固定前景色确保对比度 | ✅ | ❌ | ❌ |
| 整词匹配 | ✅ | ✅ | ✅ |
| 大小写敏感选项 | ✅ | ❌ | ❌ |
| 自定义样式 | ✅ | 部分 | ❌ |
| 类似 Vim * | ✅ | ❌ | ❌ |

## 开发

### 测试

运行测试脚本验证扩展功能：

```bash
./test.sh
```

此脚本会：
1. 清理之前的构建
2. 编译 TypeScript
3. 检查输出文件
4. 打包扩展
5. 验证包内容

### 本地调试

```bash
# 安装依赖
npm install

# 编译
npm run compile

# 监听文件变化
npm run watch

# 按 F5 启动调试（会打开新的 VS Code 窗口）
```

### 打包发布

```bash
# 安装 vsce
npm install -g vsce

# 打包
vsce package

# 发布到市场（需要 publisher 权限）
vsce publish
```

## 技术实现

- 使用 VS Code Decoration API 实现文本高亮
- 监听 `onDidChangeTextEditorSelection` 事件处理选择变化
- 使用正则表达式进行文本匹配
- 支持多编辑器实例

## 项目结构

```
vscode-highlight-word/
├── package.json              # 扩展配置
├── tsconfig.json             # TypeScript 配置
├── README.md                 # 本文件
├── install.sh                # 一键安装脚本
├── uninstall.sh              # 一键卸载脚本
├── test.sh                   # 测试脚本
├── src/
│   └── extension.ts          # 主代码
├── out/                      # 编译输出
│   ├── extension.js
│   └── extension.js.map
└── highlight-selected-word-1.0.0.vsix  # 打包后的扩展
```

## 许可证

MIT

## 问题反馈

如有问题或建议，欢迎提交 Issue。
