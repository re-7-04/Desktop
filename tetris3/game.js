// --- 必須関数のダミー実装（本来はロジックに合わせて修正してください） ---
function resetGame(p) {
    p.grid = Array.from({length: 20}, () => Array(10).fill(0));
    p.gameOver = false;
    p.score = 0;
    document.getElementById('game-over'+p.id).style.display = 'none';
    document.getElementById('score'+p.id).textContent = 'スコア: 0';
// 不要な閉じ括弧を削除
function getNextPiece(p) {
    // 1x1のブロックを返す（本来はテトリミノ生成）
    return { shape: [[1]], position: {x: 4, y: 0} };
}
function generatePiece() {
    // 1x1のブロックを返す（本来はテトリミノ生成）
    return { shape: [[1]], position: {x: 0, y: 0} };
}
function startTimer() {
    // 何もしない（本来はタイマー処理）
}

// 共通スタートボタンで両方同時に開始
function startBothPlayers() {
    players.forEach(p => {
        resetGame(p); // 必ず初期化
        p.started = true;
        p.gameOver = false;
        p.score = 0;
        p.piece = getNextPiece(p);
        p.nextPiece = generatePiece();
        drawNext(p);
        // p.piece, p.nextPieceがnullでないことを保証
        if (p.piece && p.nextPiece) {
            update(p);
        }
    });
    if (typeof startTimer === 'function') startTimer();
// 不要な閉じ括弧を削除
// 不要な閉じ括弧を削除

document.addEventListener('DOMContentLoaded', () => {
    // ...既存の初期化...
    players.forEach((p, idx) => {
        p.canvas = document.getElementById('game'+p.id);
        p.ctx = p.canvas.getContext('2d');
        p.nextCanvas = document.getElementById('next-canvas'+p.id);
        p.nextCtx = p.nextCanvas.getContext('2d');
        draw(p);
        drawNext(p);
    });
    document.addEventListener('keydown', handleKeyPress2P);
    // 共通スタートボタンイベント
    const btnAll = document.getElementById('start-btn-all');
    if (btnAll) btnAll.onclick = startBothPlayers;
});
    // プレイヤー1: A/D/S/W
    if (p1.started && !p1.gameOver) {
        if (e.key === 'a' || e.key === 'A') {
            p1.piece.position.x--;
            if (collide(p1)) p1.piece.position.x++;
        } else if (e.key === 'd' || e.key === 'D') {
            p1.piece.position.x++;
            if (collide(p1)) p1.piece.position.x--;
        } else if (e.key === 's' || e.key === 'S') {
            p1.piece.position.y++;
            if (collide(p1)) {
                p1.piece.position.y--;
                merge(p1);
                clearLines(p1);
                p1.piece = getNextPiece(p1);
                if (collide(p1)) {
                    p1.gameOver = true;
                    document.getElementById('game-over1').style.display = 'block';
                    p1.started = false;
                    return;
                }
            }
            p1.dropCounter = 0;
        } else if (e.key === 'w' || e.key === 'W') {
            rotate(p1);
        }
    }
    // プレイヤー2: 矢印キー
    if (p2.started && !p2.gameOver) {
        if (e.key === 'ArrowLeft') {
            p2.piece.position.x--;
            if (collide(p2)) p2.piece.position.x++;
        } else if (e.key === 'ArrowRight') {
            p2.piece.position.x++;
            if (collide(p2)) p2.piece.position.x--;
        } else if (e.key === 'ArrowDown') {
            p2.piece.position.y++;
            if (collide(p2)) {
                p2.piece.position.y--;
                merge(p2);
                clearLines(p2);
                p2.piece = getNextPiece(p2);
                if (collide(p2)) {
                    p2.gameOver = true;
                    document.getElementById('game-over2').style.display = 'block';
                    p2.started = false;
                    return;
                }
            }
            p2.dropCounter = 0;
        } else if (e.key === 'ArrowUp') {
            rotate(p2);
        }
    }
    p.dropCounter = 0;
    p.lastTime = 0;
// 不要な閉じ括弧を削除

document.addEventListener('DOMContentLoaded', () => {
    // 各プレイヤーのcanvas, ctx, nextCanvas, nextCtxをセット
// プレイヤー配列をグローバルに定義
const players = [
    {
        id: 1,
        started: false,
        gameOver: false,
        score: 0,
        piece: null,
        nextPiece: null,
        grid: [],
        dropCounter: 0,
        dropInterval: 1000,
        lastTime: 0,
        canvas: null,
        ctx: null,
        nextCanvas: null,
        nextCtx: null
    },
    {
        id: 2,
        started: false,
        gameOver: false,
        score: 0,
        piece: null,
        nextPiece: null,
        grid: [],
        dropCounter: 0,
        dropInterval: 1000,
        lastTime: 0,
        canvas: null,
        ctx: null,
        nextCanvas: null,
        nextCtx: null
    }
];

// キー操作ハンドラをグローバルに定義
function handleKeyPress2P(e) {
    const p1 = players[0], p2 = players[1];
    // 両方未開始またはどちらかゲームオーバー時、Enterで両方リスタート
    if ((!p1.started || p1.gameOver) || (!p2.started || p2.gameOver)) {
        if (e.key === 'Enter') {
            players.forEach(p => {
                p.started = true;
                resetGame(p);
                p.piece = getNextPiece(p);
                p.nextPiece = generatePiece();
                drawNext(p);
                update(p);
            });
            startTimer();
        }
        return;
    }
    // プレイヤー1: Shiftで交換
    if (e.key === 'Shift') {
        if (!p1.piece) return;
        const temp = p1.piece;
        p1.piece = p1.nextPiece;
        p1.piece.position = {x: Math.floor(COLS / 2) - Math.floor(p1.piece.shape[0].length / 2), y: 0};
        p1.nextPiece = temp;
        p1.nextPiece.position = {x: 0, y: 0};
        drawNext(p1);
        return;
    }
    // プレイヤー2: Qで交換
    if (e.key === 'q' || e.key === 'Q') {
        if (!p2.piece) return;
        const temp = p2.piece;
        p2.piece = p2.nextPiece;
        p2.piece.position = {x: Math.floor(COLS / 2) - Math.floor(p2.piece.shape[0].length / 2), y: 0};
        p2.nextPiece = temp;
        p2.nextPiece.position = {x: 0, y: 0};
        drawNext(p2);
        return;
    }
    // プレイヤー1: A/D/S/W
    if (p1.started && !p1.gameOver) {
        if (e.key === 'a' || e.key === 'A') {
            p1.piece.position.x--;
            if (collide(p1)) p1.piece.position.x++;
        } else if (e.key === 'd' || e.key === 'D') {
            p1.piece.position.x++;
            if (collide(p1)) p1.piece.position.x--;
        } else if (e.key === 's' || e.key === 'S') {
            p1.piece.position.y++;
            if (collide(p1)) {
                p1.piece.position.y--;
                merge(p1);
                clearLines(p1);
                p1.piece = getNextPiece(p1);
                if (collide(p1)) {
                    p1.gameOver = true;
                    document.getElementById('game-over1').style.display = 'block';
                    p1.started = false;
                    return;
                }
            }
            p1.dropCounter = 0;
        } else if (e.key === 'w' || e.key === 'W') {
            rotate(p1);
        }
    }
    // プレイヤー2: 矢印キー
    if (p2.started && !p2.gameOver) {
        if (e.key === 'ArrowLeft') {
            p2.piece.position.x--;
            if (collide(p2)) p2.piece.position.x++;
        } else if (e.key === 'ArrowRight') {
            p2.piece.position.x++;
            if (collide(p2)) p2.piece.position.x--;
        } else if (e.key === 'ArrowDown') {
            p2.piece.position.y++;
            if (collide(p2)) {
                p2.piece.position.y--;
                merge(p2);
                clearLines(p2);
                p2.piece = getNextPiece(p2);
                if (collide(p2)) {
                    p2.gameOver = true;
                    document.getElementById('game-over2').style.display = 'block';
                    p2.started = false;
                    return;
                }
            }
            p2.dropCounter = 0;
        } else if (e.key === 'ArrowUp') {
            rotate(p2);
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    // 各プレイヤーのcanvas, ctx, nextCanvas, nextCtxをセット
    players.forEach((p, idx) => {
        p.canvas = document.getElementById('game'+p.id);
        p.ctx = p.canvas.getContext('2d');
        p.nextCanvas = document.getElementById('next-canvas'+p.id);
        p.nextCtx = p.nextCanvas.getContext('2d');
        draw(p);
        drawNext(p);
    });
    document.addEventListener('keydown', handleKeyPress2P);
});

            // ここは不要になったため削除（グローバルで初期化・イベント登録済み）

// 次のブロックを描画
function drawNext(p) {
    if (!p.nextCtx) return;
    p.nextCtx.clearRect(0, 0, p.nextCanvas.width, p.nextCanvas.height);
    if (!p.nextPiece) return;
    const shape = p.nextPiece.shape;
    const blockSize = 24;
    const offsetX = Math.floor((p.nextCanvas.width - shape[0].length * blockSize) / 2);
    const offsetY = Math.floor((p.nextCanvas.height - shape.length * blockSize) / 2);
    shape.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) {
                p.nextCtx.fillStyle = COLORS[value];
                p.nextCtx.fillRect(offsetX + x * blockSize, offsetY + y * blockSize, blockSize, blockSize);
                p.nextCtx.strokeStyle = '#222';
                p.nextCtx.strokeRect(offsetX + x * blockSize, offsetY + y * blockSize, blockSize, blockSize);
            }
        });
    });
}

// ゲームのメインループ
function update(p, time = 0) {
    if (!p.started || p.gameOver) return;
    const deltaTime = time - p.lastTime;
    p.lastTime = time;
    p.dropCounter += deltaTime;
    if (p.dropCounter > p.dropInterval) {
        p.piece.position.y++;
        if (collide(p)) {
            p.piece.position.y--;
            merge(p);
            clearLines(p);
            p.piece = getNextPiece(p);
            if (collide(p)) {
                p.gameOver = true;
                document.getElementById('game-over'+p.id).style.display = 'block';
                p.started = false;
                return;
            }
        }
        p.dropCounter = 0;
    }
    draw(p);
    requestAnimationFrame((t) => update(p, t));
}
