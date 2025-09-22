window.onload = function() {
    const canvas = document.getElementById('tetris');
    const context = canvas.getContext('2d');
    const nextCanvas = document.getElementById('next-canvas');
    const nextCtx = nextCanvas.getContext('2d');
    const ROWS = 20;
    const COLS = 10;
    const arena = Array.from({length: ROWS}, () => Array(COLS).fill(0));
    const tetrominoes = [
        [[1,1,1,1]], // I
        [[2,2],[2,2]], // O
        [[0,3,0],[3,3,3]], // T
        [[0,4,4],[4,4,0]], // S
        [[5,5,0],[0,5,5]], // Z
        [[6,0,0],[6,6,6]], // J
        [[0,0,7],[7,7,7]]  // L
    ];
    let score = 0;
    let dropCounter = 0;
    let dropInterval = 500;
    let lastTime = 0;
    let gameOver = false;
    let started = false;
    let nextMatrix = null;
    const player = {
        pos: {x: 3, y: 0},
        matrix: null,
    };

    function collide(arena, player) {
        const m = player.matrix;
        const o = player.pos;
        for (let y = 0; y < m.length; ++y) {
            for (let x = 0; x < m[y].length; ++x) {
                if (m[y][x] !== 0 &&
                        (arena[y + o.y] && arena[y + o.y][x + o.x]) !== 0) {
                    return true;
                }
            }
        }
        return false;
    }

    function merge(arena, player) {
        player.matrix.forEach((row, y) => {
            row.forEach((value, x) => {
                if (value !== 0) {
                    arena[y + player.pos.y][x + player.pos.x] = value;
                }
            });
        });
    }

    function rotate(matrix) {
        return matrix[0].map((_, i) => matrix.map(row => row[i])).reverse();
    }

    function playerDrop() {
        player.pos.y++;
        if (collide(arena, player)) {
            player.pos.y--;
            merge(arena, player);
            playerReset();
            arenaSweep();
            if (collide(arena, player)) {
                document.getElementById('game-over').style.display = 'block';
                gameOver = true;
            }
        }
        dropCounter = 0;
    }

    function playerMove(dir) {
        player.pos.x += dir;
        if (collide(arena, player)) {
            player.pos.x -= dir;
        }
    }

    function playerRotate() {
        const pos = player.pos.x;
        let offset = 1;
        player.matrix = rotate(player.matrix);
        while (collide(arena, player)) {
            player.pos.x += offset;
            offset = -(offset + (offset > 0 ? 1 : -1));
            if (offset > player.matrix[0].length) {
                player.matrix = rotate(rotate(rotate(player.matrix)));
                player.pos.x = pos;
                return;
            }
        }
    }

    function arenaSweep() {
        let rowCount = 1;
        outer: for (let y = arena.length - 1; y >= 0; --y) {
            for (let x = 0; x < arena[y].length; ++x) {
                if (arena[y][x] === 0) {
                    continue outer;
                }
            }
            const row = arena.splice(y, 1)[0].fill(0);
            arena.unshift(row);
            score += rowCount * 10;
            rowCount *= 2;
        }
        document.getElementById('score').textContent = 'スコア: ' + score;
    }

    function playerReset() {
        if (!nextMatrix) {
            nextMatrix = tetrominoes[(Math.random() * tetrominoes.length) | 0];
        }
        player.matrix = nextMatrix;
        player.pos.y = 0;
        player.pos.x = ((arena[0].length / 2) | 0) - ((nextMatrix[0].length / 2) | 0);
        // 次のブロックを決める
        nextMatrix = tetrominoes[(Math.random() * tetrominoes.length) | 0];
        drawNext();
        if (collide(arena, player)) {
            gameOver = true;
            document.getElementById('game-over').style.display = 'block';
        }
    }

    function drawNext() {
        nextCtx.clearRect(0, 0, nextCanvas.width, nextCanvas.height);
        if (!nextMatrix) return;
        // ブロックを中央に描画
        const blockSize = 24;
        const offsetX = Math.floor((nextCanvas.width - nextMatrix[0].length * blockSize) / 2);
        const offsetY = Math.floor((nextCanvas.height - nextMatrix.length * blockSize) / 2);
        nextMatrix.forEach((row, y) => {
            row.forEach((value, x) => {
                if (value !== 0) {
                    nextCtx.fillStyle = [null, '#0ff', '#ff0', '#a0f', '#0f0', '#f00', '#00f', '#fa0'][value];
                    nextCtx.fillRect(offsetX + x * blockSize, offsetY + y * blockSize, blockSize, blockSize);
                    nextCtx.strokeStyle = '#222';
                    nextCtx.strokeRect(offsetX + x * blockSize, offsetY + y * blockSize, blockSize, blockSize);
                }
            });
        });
    }

    function drawMatrix(matrix, offset) {
        matrix.forEach((row, y) => {
            row.forEach((value, x) => {
                if (value !== 0) {
                    context.fillStyle = [null, '#0ff', '#ff0', '#a0f', '#0f0', '#f00', '#00f', '#fa0'][value];
                    context.fillRect(x + offset.x, y + offset.y, 1, 1);
                    context.strokeStyle = '#222';
                    context.strokeRect(x + offset.x, y + offset.y, 1, 1);
                }
            });
        });
    }

    function draw() {
        context.fillStyle = '#111';
        context.fillRect(0, 0, COLS, ROWS);
        drawMatrix(arena, {x:0, y:0});
        drawMatrix(player.matrix, player.pos);
    }


    function update(time = 0) {
        if (!started || gameOver) return;
        const delta = time - lastTime;
        lastTime = time;
        dropCounter += delta;
        if (dropCounter > dropInterval) {
            playerDrop();
        }
        draw();
        requestAnimationFrame(update);
    }


    document.addEventListener('keydown', e => {
        if (!started || gameOver) return;
        if (e.key === 'ArrowLeft') playerMove(-1);
        else if (e.key === 'ArrowRight') playerMove(1);
        else if (e.key === 'ArrowDown') playerDrop();
        else if (e.key === 'ArrowUp') playerRotate();
    });

    // 右クリックでゲーム開始
    canvas.addEventListener('contextmenu', function(e) {
        e.preventDefault();
        if (!started) {
            started = true;
            gameOver = false;
            document.getElementById('game-over').style.display = 'none';
            score = 0;
            for (let y = 0; y < arena.length; y++) arena[y].fill(0);
            playerReset();
            update();
        }
    });

    // 次ブロック変更ボタン
    const changeNextBtn = document.getElementById('change-next-btn');
    if (changeNextBtn) {
        changeNextBtn.addEventListener('click', function() {
            nextMatrix = tetrominoes[(Math.random() * tetrominoes.length) | 0];
            drawNext();
        });
    }

    // 初期状態は停止、画面だけ描画
    draw();
    drawNext();
};
