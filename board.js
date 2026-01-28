// 将棋盤の描画と管理
class ShogiBoard {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.cellSize = 60;
        this.board = getInitialBoard();
        this.selectedPiece = null;
        this.validMoves = [];
        this.currentTurn = 'black'; // 先手から開始
        this.capturedPieces = { black: [], white: [] };

        this.canvas.addEventListener('click', (e) => this.handleClick(e));
        this.draw();
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.drawBoard();
        this.drawPieces();
        this.drawValidMoves();
    }

    drawBoard() {
        // 盤面の背景
        this.ctx.fillStyle = '#f5deb3';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // グリッド線
        this.ctx.strokeStyle = '#333';
        this.ctx.lineWidth = 1;

        for (let i = 0; i <= 9; i++) {
            // 縦線
            this.ctx.beginPath();
            this.ctx.moveTo(i * this.cellSize, 0);
            this.ctx.lineTo(i * this.cellSize, 9 * this.cellSize);
            this.ctx.stroke();

            // 横線
            this.ctx.beginPath();
            this.ctx.moveTo(0, i * this.cellSize);
            this.ctx.lineTo(9 * this.cellSize, i * this.cellSize);
            this.ctx.stroke();
        }

        // 星（目印）の位置
        const stars = [[2, 2], [2, 6], [6, 2], [6, 6]];
        stars.forEach(([row, col]) => {
            this.ctx.beginPath();
            this.ctx.arc(col * this.cellSize + this.cellSize / 2,
                        row * this.cellSize + this.cellSize / 2,
                        3, 0, Math.PI * 2);
            this.ctx.fillStyle = '#333';
            this.ctx.fill();
        });
    }

    drawPieces() {
        this.ctx.font = 'bold 28px serif';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';

        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                const pieceKey = this.board[row][col];
                if (pieceKey) {
                    const piece = PIECES[pieceKey];
                    const x = col * this.cellSize + this.cellSize / 2;
                    const y = row * this.cellSize + this.cellSize / 2;

                    // 駒の背景（五角形風）
                    this.ctx.save();
                    this.ctx.translate(x, y);

                    // 後手の駒は180度回転
                    if (piece.side === 'white') {
                        this.ctx.rotate(Math.PI);
                    }

                    // 駒の形を描画
                    this.ctx.fillStyle = piece.side === 'black' ? '#fff5e6' : '#ffe6e6';
                    this.ctx.strokeStyle = '#333';
                    this.ctx.lineWidth = 2;

                    this.ctx.beginPath();
                    this.ctx.moveTo(0, -22);
                    this.ctx.lineTo(15, -10);
                    this.ctx.lineTo(15, 18);
                    this.ctx.lineTo(-15, 18);
                    this.ctx.lineTo(-15, -10);
                    this.ctx.closePath();
                    this.ctx.fill();
                    this.ctx.stroke();

                    // 駒の文字
                    this.ctx.fillStyle = piece.promoted ? '#d00' : '#000';
                    this.ctx.fillText(piece.kanji, 0, 2);

                    this.ctx.restore();

                    // 選択されている駒をハイライト
                    if (this.selectedPiece &&
                        this.selectedPiece.row === row &&
                        this.selectedPiece.col === col) {
                        this.ctx.strokeStyle = '#0066ff';
                        this.ctx.lineWidth = 3;
                        this.ctx.strokeRect(col * this.cellSize, row * this.cellSize,
                                          this.cellSize, this.cellSize);
                    }
                }
            }
        }
    }

    drawValidMoves() {
        this.ctx.fillStyle = 'rgba(0, 200, 0, 0.3)';
        this.validMoves.forEach(([row, col]) => {
            this.ctx.fillRect(col * this.cellSize + 5, row * this.cellSize + 5,
                            this.cellSize - 10, this.cellSize - 10);
        });
    }

    handleClick(event) {
        const rect = this.canvas.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        const col = Math.floor(x / this.cellSize);
        const row = Math.floor(y / this.cellSize);

        if (row < 0 || row >= 9 || col < 0 || col >= 9) return;

        // 有効な移動先をクリックした場合
        if (this.selectedPiece && this.isValidMove(row, col)) {
            this.movePiece(this.selectedPiece.row, this.selectedPiece.col, row, col);
            this.selectedPiece = null;
            this.validMoves = [];
            this.draw();
            return;
        }

        // 駒を選択
        const pieceKey = this.board[row][col];
        if (pieceKey && PIECES[pieceKey].side === this.currentTurn) {
            this.selectedPiece = { row, col, pieceKey };
            this.validMoves = getPieceMoves(pieceKey, row, col, this.board);
            this.draw();
        } else {
            this.selectedPiece = null;
            this.validMoves = [];
            this.draw();
        }
    }

    isValidMove(row, col) {
        return this.validMoves.some(([r, c]) => r === row && c === col);
    }

    movePiece(fromRow, fromCol, toRow, toCol) {
        const pieceKey = this.board[fromRow][fromCol];
        const capturedPiece = this.board[toRow][toCol];

        // 駒を取った場合
        if (capturedPiece) {
            const side = PIECES[pieceKey].side;
            this.capturedPieces[side].push(capturedPiece);
            this.updateCapturedPieces();
        }

        // 駒を移動
        this.board[toRow][toCol] = pieceKey;
        this.board[fromRow][fromCol] = null;

        // ターン交代
        this.currentTurn = this.currentTurn === 'black' ? 'white' : 'black';

        return { from: [fromRow, fromCol], to: [toRow, toCol], piece: pieceKey };
    }

    updateCapturedPieces() {
        const blackDiv = document.getElementById('capturedBlack');
        const whiteDiv = document.getElementById('capturedWhite');

        blackDiv.innerHTML = '<strong>先手の持ち駒:</strong> ';
        this.capturedPieces.black.forEach(pieceKey => {
            const span = document.createElement('span');
            span.className = 'captured-piece';
            span.textContent = PIECES[pieceKey].kanji;
            blackDiv.appendChild(span);
        });

        whiteDiv.innerHTML = '<strong>後手の持ち駒:</strong> ';
        this.capturedPieces.white.forEach(pieceKey => {
            const span = document.createElement('span');
            span.className = 'captured-piece';
            span.textContent = PIECES[pieceKey].kanji;
            whiteDiv.appendChild(span);
        });
    }

    reset() {
        this.board = getInitialBoard();
        this.selectedPiece = null;
        this.validMoves = [];
        this.currentTurn = 'black';
        this.capturedPieces = { black: [], white: [] };
        this.updateCapturedPieces();
        this.draw();
    }

    makeMove(fromRow, fromCol, toRow, toCol) {
        const pieceKey = this.board[fromRow][fromCol];
        if (!pieceKey) return false;

        const validMoves = getPieceMoves(pieceKey, fromRow, fromCol, this.board);
        const isValid = validMoves.some(([r, c]) => r === toRow && c === toCol);

        if (isValid) {
            return this.movePiece(fromRow, fromCol, toRow, toCol);
        }

        return false;
    }

    getBoardState() {
        return JSON.parse(JSON.stringify(this.board));
    }

    setBoardState(boardState) {
        this.board = JSON.parse(JSON.stringify(boardState));
        this.draw();
    }
}
