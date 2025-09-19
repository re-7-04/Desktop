// ゲームの設定
const COLS = 10;
const ROWS = 20;
const BLOCK_SIZE = 30;
const COLORS = [
    null,
    '#FF0D72', // Z
    '#0DC2FF', // I
    '#0DFF72', // S
    '#F538FF', // T
    '#FF8E0D', // L
    '#FFE138', // O
    '#3877FF'  // J
];

// テトロミノの形
const PIECES = [
    [[1, 1, 1, 1]],                         // I
    [[2, 2], [2, 2]],                       // O
    [[0, 3, 3], [3, 3, 0]],                 // S
    [[4, 4, 0], [0, 4, 4]],                 // Z
    [[0, 5, 0], [5, 5, 5]],                 // T
    [[6, 0, 0], [6, 6, 6]],                 // L
    [[0, 0, 7], [7, 7, 7]]                  // J
];

// ゲーム状態
let canvas;
let ctx;
let grid = Array(ROWS).fill().map(() => Array(COLS).fill(0));
let piece = null;
let dropCounter = 0;
let dropInterval = 1000;
let lastTime = 0;
let score = 0;
let gameOver = false;

// ゲーム開始時の処理
document.addEventListener('DOMContentLoaded', () => {
    canvas = document.getElementById('game');
    ctx = canvas.getContext('2d');
    
    // キャンバスのサイズを設定
    canvas.width = COLS * BLOCK_SIZE;
    canvas.height = ROWS * BLOCK_SIZE;
    ctx.scale(1, 1);
    
    // 最初のピースを生成
    generatePiece();
    
    // キーボードイベントの設定
    document.addEventListener('keydown', handleKeyPress);
    
    // ゲームループ開始
    update();
});

// 新しいピースを生成
function generatePiece() {
    const piece = PIECES[Math.floor(Math.random() * PIECES.length)];
    return {
        position: {x: Math.floor(COLS / 2) - Math.floor(piece[0].length / 2), y: 0},
        shape: piece
    };
}

// 衝突判定
function collide() {
    const [m, o] = [piece.shape, piece.position];
    for (let y = 0; y < m.length; y++) {
        for (let x = 0; x < m[y].length; x++) {
            if (m[y][x] !== 0 &&
                (grid[y + o.y] &&
                grid[y + o.y][x + o.x]) !== 0) {
                return true;
            }
        }
    }
    return false;
}

// ピースを盤面に固定
function merge() {
    piece.shape.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) {
                grid[y + piece.position.y][x + piece.position.x] = value;
            }
        });
    });
}

// ライン消去
function clearLines() {
    let linesCleared = 0;
    outer: for (let y = grid.length - 1; y >= 0; y--) {
        for (let x = 0; x < grid[y].length; x++) {
            if (grid[y][x] === 0) {
                continue outer;
            }
        }
        
        // この行を消して上から新しい行を追加
        grid.splice(y, 1);
        grid.unshift(Array(COLS).fill(0));
        linesCleared++;
        y++;
    }
    
    // スコア加算
    if (linesCleared > 0) {
        score += linesCleared * 100;
        document.getElementById('score').textContent = `スコア: ${score}`;
    }
}

// ピースの回転
function rotate() {
    const rotated = piece.shape[0].map((_, i) =>
        piece.shape.map(row => row[i]).reverse()
    );
    
    piece.shape = rotated;
    
    // 壁にめり込んでいたら戻す
    if (collide()) {
        piece.shape = piece.shape[0].map((_, i) =>
            piece.shape.map(row => row[piece.shape.length - 1 - i])
        );
    }
}

// キー入力の処理
function handleKeyPress(e) {
    if (gameOver) return;
    
    if (e.key === 'ArrowLeft') {
        piece.position.x--;
        if (collide()) {
            piece.position.x++;
        }
    }
    else if (e.key === 'ArrowRight') {
        piece.position.x++;
        if (collide()) {
            piece.position.x--;
        }
    }
    else if (e.key === 'ArrowDown') {
        piece.position.y++;
        if (collide()) {
            piece.position.y--;
            merge();
            clearLines();
            piece = generatePiece();
            if (collide()) {
                gameOver = true;
                alert('ゲームオーバー！');
                return;
            }
        }
        dropCounter = 0;
    }
    else if (e.key === 'ArrowUp') {
        rotate();
    }
}

// 描画処理
function draw() {
    // 背景をクリア
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // 固定されたブロックを描画
    grid.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) {
                ctx.fillStyle = COLORS[value];
                ctx.fillRect(x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE - 1, BLOCK_SIZE - 1);
            }
        });
    });
    
    // 現在のピースを描画
    piece.shape.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) {
                ctx.fillStyle = COLORS[value];
                ctx.fillRect(
                    (piece.position.x + x) * BLOCK_SIZE,
                    (piece.position.y + y) * BLOCK_SIZE,
                    BLOCK_SIZE - 1,
                    BLOCK_SIZE - 1
                );
            }
        });
    });
}

// ゲームのメインループ
function update(time = 0) {
    if (gameOver) return;
    
    const deltaTime = time - lastTime;
    lastTime = time;
    dropCounter += deltaTime;
    
    if (dropCounter > dropInterval) {
        piece.position.y++;
        if (collide()) {
            piece.position.y--;
            merge();
            clearLines();
            piece = generatePiece();
            if (collide()) {
                gameOver = true;
                alert('ゲームオーバー！');
                return;
            }
        }
        dropCounter = 0;
    }
    
    draw();
    requestAnimationFrame(update);
}

// 初期ピース生成
piece = generatePiece();
