// ========================================
// メインアプリケーション
// ========================================

// グローバル変数
let editorManager;
let codeExecutor;
let codeAnalyzer;
let currentTab = 'structure';

// コードスニペット
const snippets = {
    hello: `// Hello World の例
console.log('Hello, World!');
console.log('JavaScriptへようこそ！');`,

    semicolon: `// セミコロン問題の例
// ⚠️ この例は意図しない動作を引き起こす可能性があります

alert("エラーが発生する例")
[1, 2, 3].forEach(num => console.log(num))

// 👆 上記は以下のように解釈されます:
// alert("エラーが発生する例")[1, 2, 3].forEach(...)

// 正しい書き方:
alert("正しい例");
[1, 2, 3].forEach(num => console.log(num));`,

    array: `// 配列操作の例
const numbers = [1, 2, 3, 4, 5];

// forEachで各要素を処理
numbers.forEach(num => {
    console.log('数値:', num);
});

// mapで新しい配列を作成
const doubled = numbers.map(num => num * 2);
console.log('2倍:', doubled);

// filterで条件に合う要素を抽出
const evens = numbers.filter(num => num % 2 === 0);
console.log('偶数:', evens);`,

    function: `// 関数定義の例

// 関数宣言
function greet(name) {
    return \`こんにちは、\${name}さん！\`;
}

// 関数を呼び出し
console.log(greet('太郎'));

// アロー関数
const add = (a, b) => a + b;
console.log('3 + 5 =', add(3, 5));

// 高階関数
function repeat(fn, times) {
    for (let i = 0; i < times; i++) {
        fn(i);
    }
}

repeat(num => console.log(\`実行 \${num + 1}回目\`), 3);`
};

// DOMが読み込まれたら初期化
document.addEventListener('DOMContentLoaded', () => {
    init();
});

// 初期化関数
function init() {
    // インスタンスを作成
    editorManager = new EditorManager('codeEditor');
    codeExecutor = new CodeExecutor('output');
    codeAnalyzer = new CodeAnalyzer();

    // エディタを初期化
    editorManager.init();

    // イベントリスナーを設定
    setupEventListeners();

    // 初期メッセージを表示
    showWelcomeMessage();
}

// イベントリスナーの設定
function setupEventListeners() {
    // 実行ボタン
    document.getElementById('runBtn').addEventListener('click', runCode);

    // クリアボタン
    document.getElementById('clearBtn').addEventListener('click', () => {
        editorManager.clear();
        codeExecutor.clearOutput();
        document.getElementById('analysisOutput').innerHTML = '<p class="info-text">コードを実行すると、構造解析が表示されます</p>';
    });

    // 出力クリアボタン
    document.getElementById('clearOutputBtn').addEventListener('click', () => {
        codeExecutor.clearOutput();
    });

    // スニペット選択
    document.getElementById('snippetSelect').addEventListener('change', (e) => {
        const snippetKey = e.target.value;
        if (snippetKey && snippets[snippetKey]) {
            editorManager.setCode(snippets[snippetKey]);
        }
        // 選択をリセット
        e.target.value = '';
    });

    // タブボタン
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const tab = e.target.dataset.tab;
            switchTab(tab);
        });
    });
}

// コードを実行
function runCode() {
    const code = editorManager.getCode();

    if (!code.trim()) {
        codeExecutor.clearOutput();
        codeExecutor.addLog('⚠️ コードが入力されていません', 'warn');
        return;
    }

    // コードを実行
    codeExecutor.execute(code);

    // コードを解析
    const result = codeAnalyzer.analyze(code);

    if (result.success) {
        // 現在のタブに応じて解析結果を表示
        updateAnalysisView();
    } else {
        document.getElementById('analysisOutput').innerHTML = `
            <div class="semicolon-warning">
                <strong>❌ 構文エラー</strong>
                <p>${result.error}</p>
            </div>
        `;
    }
}

// タブを切り替え
function switchTab(tab) {
    currentTab = tab;

    // タブボタンのアクティブ状態を更新
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tab);
    });

    // 解析ビューを更新
    updateAnalysisView();
}

// 解析ビューを更新
function updateAnalysisView() {
    const analysisOutput = document.getElementById('analysisOutput');

    if (!codeAnalyzer.ast) {
        analysisOutput.innerHTML = '<p class="info-text">コードを実行すると、構造解析が表示されます</p>';
        return;
    }

    let html = '';

    switch (currentTab) {
        case 'structure':
            html = codeAnalyzer.getStructureView();
            break;
        case 'ast':
            html = codeAnalyzer.getASTView();
            break;
        case 'semicolon':
            html = codeAnalyzer.getSemicolonView();
            break;
        default:
            html = '<p class="info-text">不明なタブです</p>';
    }

    analysisOutput.innerHTML = html;
}

// ウェルカムメッセージを表示
function showWelcomeMessage() {
    const welcomeHtml = `
        <div class="output-line log">
            <strong>🧪 JavaScript Lab へようこそ！</strong>
        </div>
        <div class="output-line log">
            👈 左側のエディタにJavaScriptコードを入力してください
        </div>
        <div class="output-line log">
            ▶️ 「実行」ボタンをクリックするか、Ctrl+Enter で実行できます
        </div>
        <div class="output-line log">
            🔍 実行後、下のパネルでコード構造を解析できます
        </div>
        <div class="output-line log" style="margin-top: 0.5rem;">
            💡 ヒント: 上のドロップダウンからコード例を選択できます
        </div>
    `;

    document.getElementById('output').innerHTML = welcomeHtml;
}
