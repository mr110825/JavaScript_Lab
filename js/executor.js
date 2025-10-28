// ========================================
// コード実行モジュール
// ========================================

class CodeExecutor {
    constructor(outputElementId) {
        this.outputElement = document.getElementById(outputElementId);
        this.logs = [];
    }

    // 出力をクリア
    clearOutput() {
        this.outputElement.innerHTML = '';
        this.logs = [];
    }

    // ログを追加
    addLog(message, type = 'log') {
        const logEntry = { message, type, timestamp: new Date() };
        this.logs.push(logEntry);

        const logElement = document.createElement('div');
        logElement.className = `output-line ${type}`;
        logElement.textContent = message;

        this.outputElement.appendChild(logElement);

        // 自動スクロール
        this.outputElement.scrollTop = this.outputElement.scrollHeight;
    }

    // コードを実行
    execute(code) {
        this.clearOutput();

        // 開始時刻を記録
        const startTime = performance.now();

        // console メソッドをキャプチャ
        const originalConsole = {
            log: console.log,
            error: console.error,
            warn: console.warn,
            info: console.info
        };

        // カスタムコンソール
        const customConsole = {
            log: (...args) => {
                const message = args.map(arg => this.formatValue(arg)).join(' ');
                this.addLog(`> ${message}`, 'log');
                originalConsole.log(...args);
            },
            error: (...args) => {
                const message = args.map(arg => this.formatValue(arg)).join(' ');
                this.addLog(`❌ ${message}`, 'error');
                originalConsole.error(...args);
            },
            warn: (...args) => {
                const message = args.map(arg => this.formatValue(arg)).join(' ');
                this.addLog(`⚠️ ${message}`, 'warn');
                originalConsole.warn(...args);
            },
            info: (...args) => {
                const message = args.map(arg => this.formatValue(arg)).join(' ');
                this.addLog(`ℹ️ ${message}`, 'log');
                originalConsole.info(...args);
            }
        };

        // alertをキャプチャ
        const originalAlert = window.alert;
        window.alert = (message) => {
            this.addLog(`🔔 Alert: ${message}`, 'warn');
        };

        try {
            // コードを実行
            const wrappedCode = `
                (function() {
                    const console = customConsole;
                    ${code}
                })();
            `;

            // evalの代わりにFunctionコンストラクタを使用（より安全）
            const executeFunction = new Function('customConsole', wrappedCode);
            executeFunction(customConsole);

            // 実行時間を計算
            const endTime = performance.now();
            const executionTime = (endTime - startTime).toFixed(2);

            this.addLog(`✅ 実行完了 (${executionTime}ms)`, 'success');

        } catch (error) {
            // エラーをキャッチして表示
            this.addLog(`❌ エラー: ${error.message}`, 'error');

            if (error.stack) {
                const stackLines = error.stack.split('\n').slice(0, 3);
                stackLines.forEach(line => {
                    this.addLog(`   ${line.trim()}`, 'error');
                });
            }
        } finally {
            // 元のコンソールとalertを復元
            window.alert = originalAlert;
        }

        return this.logs;
    }

    // 値をフォーマット
    formatValue(value) {
        if (value === null) return 'null';
        if (value === undefined) return 'undefined';
        if (typeof value === 'string') return value;
        if (typeof value === 'function') return `[Function: ${value.name || 'anonymous'}]`;
        if (Array.isArray(value)) return JSON.stringify(value);
        if (typeof value === 'object') {
            try {
                return JSON.stringify(value, null, 2);
            } catch (e) {
                return '[Object]';
            }
        }
        return String(value);
    }
}
