// ========================================
// コード解析モジュール
// ========================================

class CodeAnalyzer {
    constructor() {
        this.ast = null;
        this.code = '';
        this.lines = [];
    }

    // コードを解析
    analyze(code) {
        this.code = code;
        this.lines = code.split('\n');

        try {
            // Acornを使用してASTを生成
            this.ast = acorn.parse(code, {
                ecmaVersion: 2022,
                sourceType: 'script',
                locations: true
            });

            return {
                success: true,
                ast: this.ast
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    // 構造ビューを生成
    getStructureView() {
        if (!this.ast) return '<p class="info-text">コードを解析できません</p>';

        let html = '<div class="structure-view">';
        html += '<h3>📋 コード構造</h3>';

        // 文の数をカウント
        const statements = this.countStatements(this.ast);
        html += `<p>総文数: <strong>${statements}</strong></p>`;

        // 各行の構造を表示
        html += '<div style="margin-top: 1rem;">';
        this.lines.forEach((line, index) => {
            const lineNum = index + 1;
            const trimmed = line.trim();

            if (trimmed === '') {
                html += `<div style="color: #64748b; margin: 0.25rem 0;">行${lineNum}: (空行)</div>`;
            } else if (trimmed.startsWith('//')) {
                html += `<div style="color: #10b981; margin: 0.25rem 0;">行${lineNum}: 💬 コメント</div>`;
            } else if (trimmed.startsWith('/*') || trimmed.endsWith('*/')) {
                html += `<div style="color: #10b981; margin: 0.25rem 0;">行${lineNum}: 💬 複数行コメント</div>`;
            } else {
                const hasSemicolon = trimmed.endsWith(';');
                const icon = hasSemicolon ? '✅' : '⚠️';
                html += `<div style="margin: 0.25rem 0;">行${lineNum}: ${icon} 文 ${hasSemicolon ? '(セミコロンあり)' : '(セミコロンなし)'}</div>`;
            }
        });
        html += '</div>';

        html += '</div>';
        return html;
    }

    // ASTビューを生成
    getASTView() {
        if (!this.ast) return '<p class="info-text">コードを解析できません</p>';

        let html = '<div class="ast-tree">';
        html += '<h3>🌳 抽象構文木 (AST)</h3>';
        html += this.renderASTNode(this.ast, 0);
        html += '</div>';

        return html;
    }

    // ASTノードをレンダリング
    renderASTNode(node, depth) {
        if (!node || typeof node !== 'object') return '';

        const indent = '  '.repeat(depth);
        let html = '';

        if (node.type) {
            html += `<div class="ast-node" style="margin-left: ${depth * 1.5}rem;">`;
            html += `<span class="ast-type">${node.type}</span>`;

            // 重要なプロパティを表示
            if (node.name) {
                html += ` <span class="ast-value">name: "${node.name}"</span>`;
            }
            if (node.value !== undefined) {
                html += ` <span class="ast-value">value: ${JSON.stringify(node.value)}</span>`;
            }
            if (node.operator) {
                html += ` <span class="ast-value">op: "${node.operator}"</span>`;
            }

            // 子ノードを再帰的にレンダリング（深さ制限あり）
            if (depth < 3) {
                if (node.body) {
                    if (Array.isArray(node.body)) {
                        node.body.slice(0, 5).forEach(child => {
                            html += this.renderASTNode(child, depth + 1);
                        });
                    } else {
                        html += this.renderASTNode(node.body, depth + 1);
                    }
                }
                if (node.expression) {
                    html += this.renderASTNode(node.expression, depth + 1);
                }
            }

            html += '</div>';
        }

        return html;
    }

    // セミコロン解析ビューを生成
    getSemicolonView() {
        if (!this.ast) return '<p class="info-text">コードを解析できません</p>';

        let html = '<div class="semicolon-analysis">';
        html += '<h3>🔍 セミコロン解析</h3>';

        const warnings = [];
        const infos = [];

        this.lines.forEach((line, index) => {
            const lineNum = index + 1;
            const trimmed = line.trim();

            // 空行やコメントはスキップ
            if (trimmed === '' || trimmed.startsWith('//') || trimmed.startsWith('/*')) {
                return;
            }

            // セミコロンがない行をチェック
            if (!trimmed.endsWith(';') && !trimmed.endsWith('{') && !trimmed.endsWith('}')) {
                // 次の行をチェック
                const nextLine = this.lines[index + 1];
                if (nextLine) {
                    const nextTrimmed = nextLine.trim();

                    // 危険なパターン: 次の行が [ や ( で始まる
                    if (nextTrimmed.startsWith('[') || nextTrimmed.startsWith('(')) {
                        warnings.push({
                            line: lineNum,
                            code: trimmed,
                            message: `⚠️ 警告: 行${lineNum}の後にセミコロンがありません。次の行が "${nextTrimmed[0]}" で始まるため、意図しない動作の可能性があります。`
                        });
                    } else {
                        infos.push({
                            line: lineNum,
                            code: trimmed,
                            message: `ℹ️ 行${lineNum}: セミコロンなし（自動挿入されます）`
                        });
                    }
                }
            }
        });

        // 警告を表示
        if (warnings.length > 0) {
            warnings.forEach(warning => {
                html += `<div class="semicolon-warning">`;
                html += `<div style="font-weight: 600; margin-bottom: 0.5rem;">${warning.message}</div>`;
                html += `<div class="code-highlight">${this.escapeHtml(warning.code)}</div>`;
                html += `<div style="font-size: 0.85rem; margin-top: 0.5rem;">💡 修正案: セミコロンを追加してください</div>`;
                html += `</div>`;
            });
        } else {
            html += '<div class="semicolon-info">✅ セミコロンの問題は検出されませんでした</div>';
        }

        // 情報を表示
        if (infos.length > 0) {
            html += '<div style="margin-top: 1rem;"><strong>自動挿入されるセミコロン:</strong></div>';
            infos.forEach(info => {
                html += `<div class="semicolon-info" style="margin-top: 0.5rem;">`;
                html += `${info.message}`;
                html += `<div class="code-highlight">${this.escapeHtml(info.code)}</div>`;
                html += `</div>`;
            });
        }

        html += '</div>';
        return html;
    }

    // 文の数をカウント
    countStatements(node) {
        if (!node) return 0;

        let count = 0;

        if (node.type === 'ExpressionStatement' ||
            node.type === 'VariableDeclaration' ||
            node.type === 'FunctionDeclaration') {
            count++;
        }

        if (node.body) {
            if (Array.isArray(node.body)) {
                node.body.forEach(child => {
                    count += this.countStatements(child);
                });
            } else {
                count += this.countStatements(node.body);
            }
        }

        return count;
    }

    // HTMLエスケープ
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}
