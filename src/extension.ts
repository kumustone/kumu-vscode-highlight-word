import * as vscode from 'vscode';

let highlightDecorationType: vscode.TextEditorDecorationType;
let currentHighlightedWord: string | null = null;
let currentEditor: vscode.TextEditor | undefined;

// 颜色配置参考：
// 1. VS Code 官方主题标准: https://code.visualstudio.com/api/references/theme-color
//    - editor.wordHighlightBackground: 标识符高亮背景
//    - editor.selectionHighlightBackground: 相同内容选择高亮
// 2. vim-illuminate (3.7k+ stars): https://github.com/RRethy/vim-illuminate
//    - 使用 Visual 和 IncSearch 高亮组
// 3. highlight-words VS Code 扩展 (100k+ 下载): 使用高对比度黄/蓝色

// 颜色配置 - Dark Theme
// 背景色: RAL 6038 荧光绿
// 前景色: PANTONE 425 C 炭灰
const DARK_THEME_COLORS = {
    backgroundColor: '#00F70066',    // RAL 6038 荧光绿 40%透明度 (66 = 102/255)
    borderColor: '#00F70099',        // 同色系边框 60%透明度 (99 = 153/255)
    color: '#333333'                 // PANTONE 425 C 炭灰
};

// 颜色配置 - Light Theme
// 背景色: PANTONE 2925 C 亮蓝
// 前景色: PANTONE Cool Gray 11 C 深灰
const LIGHT_THEME_COLORS = {
    backgroundColor: '#009CDE4D',    // PANTONE 2925 C 亮蓝 30%透明度 (4D = 77/255)
    borderColor: '#009CDE80',        // 同色系边框 50%透明度 (80 = 128/255)
    color: '#4A4A4A'                 // PANTONE Cool Gray 11 C 深灰
};

export function activate(context: vscode.ExtensionContext) {
    console.log('Highlight Selected Word extension is now active');

    // 创建装饰器类型
    createDecorationType();

    // 监听配置变化
    context.subscriptions.push(
        vscode.workspace.onDidChangeConfiguration((e) => {
            if (e.affectsConfiguration('highlightSelectedWord')) {
                createDecorationType();
                // 重新应用当前高亮
                if (currentHighlightedWord && currentEditor) {
                    highlightWord(currentEditor, currentHighlightedWord);
                }
            }
        })
    );

    // 监听主题变化
    context.subscriptions.push(
        vscode.window.onDidChangeActiveColorTheme(() => {
            createDecorationType();
            if (currentHighlightedWord && currentEditor) {
                highlightWord(currentEditor, currentHighlightedWord);
            }
        })
    );

    // 监听选择变化（核心功能）
    context.subscriptions.push(
        vscode.window.onDidChangeTextEditorSelection((e) => {
            handleSelectionChange(e.textEditor, e.selections);
        })
    );

    // 监听活动编辑器变化
    context.subscriptions.push(
        vscode.window.onDidChangeActiveTextEditor((editor) => {
            if (editor && currentHighlightedWord) {
                currentEditor = editor;
                highlightWord(editor, currentHighlightedWord);
            }
        })
    );

    // 注册命令：切换高亮
    context.subscriptions.push(
        vscode.commands.registerCommand('highlightSelectedWord.toggle', () => {
            const editor = vscode.window.activeTextEditor;
            if (!editor) return;

            const selection = editor.selection;
            if (selection.isEmpty) {
                // 如果没有选择，清除高亮
                clearHighlight();
                return;
            }

            const selectedText = editor.document.getText(selection);

            // 如果选中的和当前高亮的是同一个，则取消高亮
            if (currentHighlightedWord === selectedText) {
                clearHighlight();
            } else {
                highlightWord(editor, selectedText);
            }
        })
    );

    // 注册命令：清除高亮
    context.subscriptions.push(
        vscode.commands.registerCommand('highlightSelectedWord.clear', () => {
            clearHighlight();
        })
    );

    // 注册命令：高亮当前单词（类似 Vim 的 *）
    context.subscriptions.push(
        vscode.commands.registerCommand('highlightSelectedWord.highlightWordUnderCursor', () => {
            const editor = vscode.window.activeTextEditor;
            if (!editor) return;

            const position = editor.selection.active;
            const wordRange = editor.document.getWordRangeAtPosition(position);

            if (wordRange) {
                const word = editor.document.getText(wordRange);
                highlightWord(editor, word);
            }
        })
    );
}

/**
 * 获取当前主题的颜色配置
 * 支持5个配置项：
 * - darkBackgroundColor / darkForegroundColor
 * - lightBackgroundColor / lightForegroundColor
 * - borderColor（可选，默认与background一致）
 */
function getThemeColors(): { backgroundColor: string; borderColor: string; color: string } {
    const config = vscode.workspace.getConfiguration('highlightSelectedWord');

    // 判断当前主题类型
    const themeKind = vscode.window.activeColorTheme.kind;
    const isLightTheme = themeKind === vscode.ColorThemeKind.Light || themeKind === vscode.ColorThemeKind.HighContrastLight;

    if (isLightTheme) {
        // Light主题：读取 lightBackgroundColor 和 lightForegroundColor
        const backgroundColor = config.get<string>('lightBackgroundColor', LIGHT_THEME_COLORS.backgroundColor);
        const color = config.get<string>('lightForegroundColor', LIGHT_THEME_COLORS.color);
        // borderColor 可选，默认与 background 一致
        const borderColor = config.get<string>('borderColor') || backgroundColor;

        return { backgroundColor, borderColor, color };
    } else {
        // Dark主题：读取 darkBackgroundColor 和 darkForegroundColor
        const backgroundColor = config.get<string>('darkBackgroundColor', DARK_THEME_COLORS.backgroundColor);
        const color = config.get<string>('darkForegroundColor', DARK_THEME_COLORS.color);
        // borderColor 可选，默认与 background 一致
        const borderColor = config.get<string>('borderColor') || backgroundColor;

        return { backgroundColor, borderColor, color };
    }
}

/**
 * 创建装饰器类型
 */
function createDecorationType(): void {
    // 如果已存在，先销毁
    if (highlightDecorationType) {
        highlightDecorationType.dispose();
    }

    const colors = getThemeColors();

    highlightDecorationType = vscode.window.createTextEditorDecorationType({
        backgroundColor: colors.backgroundColor,
        color: colors.color,
        borderColor: colors.borderColor,
        borderWidth: '1px',
        borderStyle: 'solid',
        borderRadius: '2px',
        overviewRulerColor: colors.backgroundColor,
        overviewRulerLane: vscode.OverviewRulerLane.Center
    });
}

/**
 * 处理选择变化
 */
function handleSelectionChange(
    editor: vscode.TextEditor,
    selections: readonly vscode.Selection[]
): void {
    const config = vscode.workspace.getConfiguration('highlightSelectedWord');
    const enabled = config.get<boolean>('enabled', true);

    if (!enabled) return;

    // 只处理单个选择
    if (selections.length !== 1) {
        clearHighlight();
        return;
    }

    const selection = selections[0];

    // 如果选择为空（只是点击），清除高亮
    if (selection.isEmpty) {
        clearHighlight();
        return;
    }

    const selectedText = editor.document.getText(selection);

    // 如果选择的内容和当前高亮的不一样，更新高亮
    if (selectedText !== currentHighlightedWord) {
        highlightWord(editor, selectedText);
    }
}

/**
 * 高亮指定单词
 */
function highlightWord(editor: vscode.TextEditor, word: string): void {
    if (!word || word.trim() === '') {
        clearHighlight();
        return;
    }

    currentEditor = editor;
    currentHighlightedWord = word;

    const config = vscode.workspace.getConfiguration('highlightSelectedWord');
    const wholeWord = config.get<boolean>('wholeWord', true);
    const caseSensitive = config.get<boolean>('caseSensitive', false);

    // 转义特殊字符
    const escapedWord = escapeRegExp(word);

    // 构建正则表达式
    let pattern: string;
    if (wholeWord) {
        // 使用单词边界
        pattern = `\\b${escapedWord}\\b`;
    } else {
        pattern = escapedWord;
    }

    const decorations: vscode.DecorationOptions[] = [];
    const text = editor.document.getText();
    const flags = caseSensitive ? 'g' : 'gi';
    const regex = new RegExp(pattern, flags);

    let match: RegExpExecArray | null;
    while ((match = regex.exec(text)) !== null) {
        const startPos = editor.document.positionAt(match.index);
        const endPos = editor.document.positionAt(match.index + match[0].length);

        decorations.push({
            range: new vscode.Range(startPos, endPos)
        });
    }

    // 应用装饰
    editor.setDecorations(highlightDecorationType, decorations);
}

/**
 * 清除高亮
 */
function clearHighlight(): void {
    if (currentEditor && highlightDecorationType) {
        currentEditor.setDecorations(highlightDecorationType, []);
    }
    currentHighlightedWord = null;
}

/**
 * 转义正则表达式特殊字符
 */
function escapeRegExp(string: string): string {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function deactivate() {
    if (highlightDecorationType) {
        highlightDecorationType.dispose();
    }
}
