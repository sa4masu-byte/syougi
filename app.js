// メインアプリケーション
class ShogiApp {
    constructor() {
        this.board = new ShogiBoard('shogiBoard');
        this.currentOpening = null;
        this.currentMoveIndex = 0;
        this.isPracticeMode = false;
        this.moveHistory = [];
        this.correctMoves = 0;
        this.totalMoves = 0;

        this.initializeUI();
    }

    initializeUI() {
        // 定跡選択
        const openingSelect = document.getElementById('openingSelect');
        const startBtn = document.getElementById('startBtn');
        const resetBtn = document.getElementById('resetBtn');
        const hintBtn = document.getElementById('hintBtn');

        openingSelect.addEventListener('change', (e) => {
            startBtn.disabled = !e.target.value;
            this.currentOpening = e.target.value ? OPENINGS[e.target.value] : null;
        });

        startBtn.addEventListener('click', () => this.startPractice());
        resetBtn.addEventListener('click', () => this.reset());
        hintBtn.addEventListener('click', () => this.showHint());

        // ボードのクリックイベントをオーバーライド
        this.board.canvas.addEventListener('click', (e) => {
            if (this.isPracticeMode) {
                this.handlePracticeClick(e);
            }
        }, true);
    }

    startPractice() {
        if (!this.currentOpening) return;

        this.isPracticeMode = true;
        this.currentMoveIndex = 0;
        this.moveHistory = [];
        this.correctMoves = 0;
        this.totalMoves = 0;

        this.board.reset();
        this.updateMoveCount();
        this.updateAccuracy();
        this.showFeedback(`${this.currentOpening.name}の練習を開始します！`, 'info');

        // 先手が後手の定跡の場合は、最初の後手の手まで自動で進める
        if (this.currentOpening.moves[0].side === 'white') {
            this.makeComputerMove();
        }
    }

    handlePracticeClick(event) {
        if (!this.isPracticeMode) return;

        event.stopPropagation();
        event.preventDefault();

        const rect = this.board.canvas.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        const col = Math.floor(x / this.board.cellSize);
        const row = Math.floor(y / this.board.cellSize);

        if (row < 0 || row >= 9 || col < 0 || col >= 9) return;

        // 駒を選択中で、移動先をクリックした場合
        if (this.board.selectedPiece && this.board.isValidMove(row, col)) {
            const move = {
                from: [this.board.selectedPiece.row, this.board.selectedPiece.col],
                to: [row, col]
            };

            this.validatePlayerMove(move);
            this.board.selectedPiece = null;
            this.board.validMoves = [];
            this.board.draw();
            return;
        }

        // 駒を選択
        const pieceKey = this.board.board[row][col];
        const expectedMove = this.getExpectedMove();

        if (pieceKey && expectedMove && PIECES[pieceKey].side === expectedMove.side) {
            this.board.selectedPiece = { row, col, pieceKey };
            this.board.validMoves = getPieceMoves(pieceKey, row, col, this.board.board);
            this.board.draw();
        } else {
            this.board.selectedPiece = null;
            this.board.validMoves = [];
            this.board.draw();
        }
    }

    validatePlayerMove(move) {
        const expectedMove = this.getExpectedMove();

        if (!expectedMove) {
            this.showFeedback('定跡の練習が完了しました！お疲れ様でした。', 'success');
            this.isPracticeMode = false;
            return;
        }

        this.totalMoves++;

        // 手が正しいかチェック
        if (move.from[0] === expectedMove.from[0] &&
            move.from[1] === expectedMove.from[1] &&
            move.to[0] === expectedMove.to[0] &&
            move.to[1] === expectedMove.to[1]) {

            // 正解
            this.correctMoves++;
            this.board.makeMove(move.from[0], move.from[1], move.to[0], move.to[1]);
            this.moveHistory.push(move);
            this.currentMoveIndex++;

            this.showFeedback(
                `✓ 正解です！ ${expectedMove.description}`,
                'correct'
            );

            this.updateMoveCount();
            this.updateAccuracy();

            // 次が相手の手なら自動で指す
            setTimeout(() => {
                if (this.currentMoveIndex < this.currentOpening.moves.length) {
                    const nextMove = this.currentOpening.moves[this.currentMoveIndex];
                    if (nextMove.side !== expectedMove.side) {
                        this.makeComputerMove();
                    }
                } else {
                    this.showFeedback(
                        `🎉 完璧です！${this.currentOpening.name}の定跡をマスターしました！`,
                        'success'
                    );
                    this.isPracticeMode = false;
                }
            }, 1000);

        } else {
            // 不正解
            this.showFeedback(
                `✗ 違います。正しい手は: ${expectedMove.description}`,
                'incorrect'
            );
            this.updateAccuracy();
        }
    }

    makeComputerMove() {
        if (this.currentMoveIndex >= this.currentOpening.moves.length) return;

        const move = this.currentOpening.moves[this.currentMoveIndex];
        this.board.makeMove(move.from[0], move.from[1], move.to[0], move.to[1]);
        this.moveHistory.push(move);
        this.currentMoveIndex++;

        this.showFeedback(`相手: ${move.description}`, 'info');
        this.updateMoveCount();
    }

    getExpectedMove() {
        if (this.currentMoveIndex >= this.currentOpening.moves.length) {
            return null;
        }
        return this.currentOpening.moves[this.currentMoveIndex];
    }

    showHint() {
        if (!this.isPracticeMode) {
            this.showFeedback('練習モードを開始してください。', 'info');
            return;
        }

        const expectedMove = this.getExpectedMove();
        if (expectedMove) {
            const fromNotation = toShogiNotation(expectedMove.from[0], expectedMove.from[1]);
            const toNotation = toShogiNotation(expectedMove.to[0], expectedMove.to[1]);

            this.showFeedback(
                `💡 ヒント: ${fromNotation}から${toNotation}へ移動してください。\n${expectedMove.description}`,
                'hint'
            );

            // ヒントで該当マスをハイライト
            const [fromRow, fromCol] = expectedMove.from;
            const [toRow, toCol] = expectedMove.to;

            this.board.ctx.strokeStyle = '#ffc107';
            this.board.ctx.lineWidth = 4;
            this.board.ctx.strokeRect(fromCol * this.board.cellSize,
                                     fromRow * this.board.cellSize,
                                     this.board.cellSize,
                                     this.board.cellSize);
            this.board.ctx.strokeRect(toCol * this.board.cellSize,
                                     toRow * this.board.cellSize,
                                     this.board.cellSize,
                                     this.board.cellSize);
        }
    }

    showFeedback(message, type) {
        const feedbackArea = document.getElementById('feedbackArea');
        feedbackArea.innerHTML = `<p class="feedback-${type}">${message}</p>`;
    }

    updateMoveCount() {
        document.getElementById('moveCount').textContent =
            `${this.currentMoveIndex} / ${this.currentOpening ? this.currentOpening.moves.length : 0}`;
    }

    updateAccuracy() {
        const accuracy = this.totalMoves > 0
            ? Math.round((this.correctMoves / this.totalMoves) * 100)
            : 0;
        document.getElementById('accuracy').textContent = `${accuracy}%`;
    }

    reset() {
        this.isPracticeMode = false;
        this.currentMoveIndex = 0;
        this.moveHistory = [];
        this.correctMoves = 0;
        this.totalMoves = 0;

        this.board.reset();
        this.updateMoveCount();
        document.getElementById('accuracy').textContent = '-';
        this.showFeedback('盤面をリセットしました。', 'info');
    }
}

// アプリケーション起動
let app;
window.addEventListener('DOMContentLoaded', () => {
    app = new ShogiApp();
});
