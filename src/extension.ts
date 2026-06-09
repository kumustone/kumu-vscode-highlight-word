import * as vscode from 'vscode';

let highlightDecorationType: vscode.TextEditorDecorationType;
let currentHighlightedWord: string | null = null;
let currentEditor: vscode.TextEditor | undefined;
let debounceTimer: NodeJS.Timeout | undefined;

// 颜色配置 - Dark Theme (匹配 Noctis 紫色系)
const DARK_THEME_COLORS = {
    backgroundColor: '#bc6ec533',    // Noctis function 紫 20%
    borderColor: '#bc6ec54D',        // 同色系 30%
    color: '#ffffff'                 // 纯白，确保可读性
};

// 颜色配置 - Light Theme (降低饱和度)
const LIGHT_THEME_COLORS = {
    backgroundColor: '#4f97d74D',    // Noctis keyword 蓝 30%
    borderColor: '#4f97d780',        // 同色系 50%
    color: '#1a1a1a'                 // 近黑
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

    // 监听选择变化（核心功能，带防抖）
    context.subscriptions.push(
        vscode.window.onDidChangeTextEditorSelection((e) => {
            handleSelectionChangeDebounced(e.textEditor, e.selections);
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
 */
function getThemeColors(): { backgroundColor: string; borderColor: string; color: string } {
    const config = vscode.workspace.getConfiguration('highlightSelectedWord');

    // 判断当前主题类型
    const themeKind = vscode.window.activeColorTheme.kind;
    const isLightTheme = themeKind === vscode.ColorThemeKind.Light || themeKind === vscode.ColorThemeKind.HighContrastLight;

    if (isLightTheme) {
        const backgroundColor = config.get<string>('lightBackgroundColor', LIGHT_THEME_COLORS.backgroundColor);
        const color = config.get<string>('lightForegroundColor', LIGHT_THEME_COLORS.color);
        const borderColor = config.get<string>('lightBorderColor') || LIGHT_THEME_COLORS.borderColor;

        return { backgroundColor, borderColor, color };
    } else {
        const backgroundColor = config.get<string>('darkBackgroundColor', DARK_THEME_COLORS.backgroundColor);
        const color = config.get<string>('darkForegroundColor', DARK_THEME_COLORS.color);
        const borderColor = config.get<string>('darkBorderColor') || DARK_THEME_COLORS.borderColor;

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
 * 防抖处理的选择变化
 */
function handleSelectionChangeDebounced(
    editor: vscode.TextEditor,
    selections: readonly vscode.Selection[]
): void {
    // 清除之前的定时器
    if (debounceTimer) {
        clearTimeout(debounceTimer);
    }

    // 50ms 防抖
    debounceTimer = setTimeout(() => {
        handleSelectionChange(editor, selections);
    }, 50);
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

    // 支持多光标：找到第一个非空选区
    const activeSelection = selections.find(s => !s.isEmpty);

    // 如果没有非空选区，清除高亮
    if (!activeSelection) {
        clearHighlight();
        return;
    }

    const selectedText = editor.document.getText(activeSelection);

    // 如果选择的内容和当前高亮的不一样，更新高亮
    if (selectedText !== currentHighlightedWord) {
        highlightWord(editor, selectedText);
    }
}

/**
 * 高亮指定单词
 */
function highlightWord(editor: vscode.TextEditor, word: string): void {
    // 修复：空字符串检查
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

    // 修复：转义后为空字符串的检查
    if (escapedWord === '') {
        clearHighlight();
        return;
    }

    // 构建正则表达式
    let pattern: string;
    if (wholeWord) {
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
    if (debounceTimer) {
        clearTimeout(debounceTimer);
    }
}
