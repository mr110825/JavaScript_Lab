// ========================================
// エディタ管理モジュール
// ========================================

class EditorManager {
    constructor(textareaId) {
        this.editor = null;
        this.textareaId = textareaId;
    }

    // エディタの初期化
    init() {
        const textarea = document.getElementById(this.textareaId);

        this.editor = CodeMirror.fromTextArea(textarea, {
            mode: 'javascript',
            theme: 'monokai',
            lineNumbers: true,
            indentUnit: 2,
            tabSize: 2,
            indentWithTabs: false,
            lineWrapping: true,
            matchBrackets: true,
            autoCloseBrackets: true,
            extraKeys: {
                'Ctrl-Enter': () => {
                    // Ctrl+Enterで実行
                    document.getElementById('runBtn').click();
                },
                'Cmd-Enter': () => {
                    // Mac用
                    document.getElementById('runBtn').click();
                }
            }
        });

        // エディタのサイズを親要素に合わせる
        this.editor.setSize('100%', '100%');

        return this.editor;
    }

    // コードを取得
    getCode() {
        return this.editor ? this.editor.getValue() : '';
    }

    // コードを設定
    setCode(code) {
        if (this.editor) {
            this.editor.setValue(code);
        }
    }

    // エディタをクリア
    clear() {
        if (this.editor) {
            this.editor.setValue('');
        }
    }
}
