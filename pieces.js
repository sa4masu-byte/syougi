// 将棋の駒の定義
const PIECES = {
    // 先手（下側・黒）
    FU: { name: '歩', type: 'fu', promoted: false, side: 'black', kanji: '歩' },
    KYO: { name: '香', type: 'kyo', promoted: false, side: 'black', kanji: '香' },
    KEI: { name: '桂', type: 'kei', promoted: false, side: 'black', kanji: '桂' },
    GIN: { name: '銀', type: 'gin', promoted: false, side: 'black', kanji: '銀' },
    KIN: { name: '金', type: 'kin', promoted: false, side: 'black', kanji: '金' },
    KAKU: { name: '角', type: 'kaku', promoted: false, side: 'black', kanji: '角' },
    HISHA: { name: '飛', type: 'hisha', promoted: false, side: 'black', kanji: '飛' },
    OU: { name: '王', type: 'ou', promoted: false, side: 'black', kanji: '王' },

    // 成駒
    TO: { name: 'と', type: 'fu', promoted: true, side: 'black', kanji: 'と' },
    NKYO: { name: '成香', type: 'kyo', promoted: true, side: 'black', kanji: '杏' },
    NKEI: { name: '成桂', type: 'kei', promoted: true, side: 'black', kanji: '圭' },
    NGIN: { name: '成銀', type: 'gin', promoted: true, side: 'black', kanji: '全' },
    UMA: { name: '馬', type: 'kaku', promoted: true, side: 'black', kanji: '馬' },
    RYU: { name: '竜', type: 'hisha', promoted: true, side: 'black', kanji: '竜' },

    // 後手（上側・白）
    EFU: { name: '歩', type: 'fu', promoted: false, side: 'white', kanji: '歩' },
    EKYO: { name: '香', type: 'kyo', promoted: false, side: 'white', kanji: '香' },
    EKEI: { name: '桂', type: 'kei', promoted: false, side: 'white', kanji: '桂' },
    EGIN: { name: '銀', type: 'gin', promoted: false, side: 'white', kanji: '銀' },
    EKIN: { name: '金', type: 'kin', promoted: false, side: 'white', kanji: '金' },
    EKAKU: { name: '角', type: 'kaku', promoted: false, side: 'white', kanji: '角' },
    EHISHA: { name: '飛', type: 'hisha', promoted: false, side: 'white', kanji: '飛' },
    GYOKU: { name: '玉', type: 'ou', promoted: false, side: 'white', kanji: '玉' },

    // 後手成駒
    ETO: { name: 'と', type: 'fu', promoted: true, side: 'white', kanji: 'と' },
    ENKYO: { name: '成香', type: 'kyo', promoted: true, side: 'white', kanji: '杏' },
    ENKEI: { name: '成桂', type: 'kei', promoted: true, side: 'white', kanji: '圭' },
    ENGIN: { name: '成銀', type: 'gin', promoted: true, side: 'white', kanji: '全' },
    EUMA: { name: '馬', type: 'kaku', promoted: true, side: 'white', kanji: '馬' },
    ERYU: { name: '竜', type: 'hisha', promoted: true, side: 'white', kanji: '竜' },
};

// 初期配置
function getInitialBoard() {
    return [
        ['EKYO', 'EKEI', 'EGIN', 'EKIN', 'GYOKU', 'EKIN', 'EGIN', 'EKEI', 'EKYO'],
        [null, 'EHISHA', null, null, null, null, null, 'EKAKU', null],
        ['EFU', 'EFU', 'EFU', 'EFU', 'EFU', 'EFU', 'EFU', 'EFU', 'EFU'],
        [null, null, null, null, null, null, null, null, null],
        [null, null, null, null, null, null, null, null, null],
        [null, null, null, null, null, null, null, null, null],
        ['FU', 'FU', 'FU', 'FU', 'FU', 'FU', 'FU', 'FU', 'FU'],
        [null, 'KAKU', null, null, null, null, null, 'HISHA', null],
        ['KYO', 'KEI', 'GIN', 'KIN', 'OU', 'KIN', 'GIN', 'KEI', 'KYO']
    ];
}

// 駒の動きを取得
function getPieceMoves(pieceKey, row, col, board) {
    if (!pieceKey) return [];

    const piece = PIECES[pieceKey];
    const moves = [];
    const isBlack = piece.side === 'black';
    const direction = isBlack ? -1 : 1; // 黒は上へ、白は下へ

    switch (piece.type) {
        case 'fu': // 歩
            if (!piece.promoted) {
                const newRow = row + direction;
                if (newRow >= 0 && newRow < 9 && !isSameSide(board[newRow][col], piece.side)) {
                    moves.push([newRow, col]);
                }
            } else { // と金
                addKinMoves(moves, row, col, board, isBlack);
            }
            break;

        case 'kyo': // 香車
            if (!piece.promoted) {
                for (let i = row + direction; i >= 0 && i < 9; i += direction) {
                    if (board[i][col]) {
                        if (!isSameSide(board[i][col], piece.side)) {
                            moves.push([i, col]);
                        }
                        break;
                    }
                    moves.push([i, col]);
                }
            } else { // 成香
                addKinMoves(moves, row, col, board, isBlack);
            }
            break;

        case 'kei': // 桂馬
            if (!piece.promoted) {
                const keiMoves = [[row + direction * 2, col - 1], [row + direction * 2, col + 1]];
                keiMoves.forEach(([r, c]) => {
                    if (r >= 0 && r < 9 && c >= 0 && c < 9 && !isSameSide(board[r][c], piece.side)) {
                        moves.push([r, c]);
                    }
                });
            } else { // 成桂
                addKinMoves(moves, row, col, board, isBlack);
            }
            break;

        case 'gin': // 銀
            if (!piece.promoted) {
                const ginMoves = [
                    [row + direction, col - 1], [row + direction, col], [row + direction, col + 1],
                    [row - direction, col - 1], [row - direction, col + 1]
                ];
                ginMoves.forEach(([r, c]) => {
                    if (r >= 0 && r < 9 && c >= 0 && c < 9 && !isSameSide(board[r][c], piece.side)) {
                        moves.push([r, c]);
                    }
                });
            } else { // 成銀
                addKinMoves(moves, row, col, board, isBlack);
            }
            break;

        case 'kin': // 金
            addKinMoves(moves, row, col, board, isBlack);
            break;

        case 'kaku': // 角
            if (!piece.promoted) {
                addDiagonalMoves(moves, row, col, board, piece.side);
            } else { // 馬
                addDiagonalMoves(moves, row, col, board, piece.side);
                [[row - 1, col], [row + 1, col], [row, col - 1], [row, col + 1]].forEach(([r, c]) => {
                    if (r >= 0 && r < 9 && c >= 0 && c < 9 && !isSameSide(board[r][c], piece.side)) {
                        moves.push([r, c]);
                    }
                });
            }
            break;

        case 'hisha': // 飛車
            if (!piece.promoted) {
                addStraightMoves(moves, row, col, board, piece.side);
            } else { // 竜
                addStraightMoves(moves, row, col, board, piece.side);
                [[row - 1, col - 1], [row - 1, col + 1], [row + 1, col - 1], [row + 1, col + 1]].forEach(([r, c]) => {
                    if (r >= 0 && r < 9 && c >= 0 && c < 9 && !isSameSide(board[r][c], piece.side)) {
                        moves.push([r, c]);
                    }
                });
            }
            break;

        case 'ou': // 王・玉
            const ouMoves = [
                [row - 1, col - 1], [row - 1, col], [row - 1, col + 1],
                [row, col - 1], [row, col + 1],
                [row + 1, col - 1], [row + 1, col], [row + 1, col + 1]
            ];
            ouMoves.forEach(([r, c]) => {
                if (r >= 0 && r < 9 && c >= 0 && c < 9 && !isSameSide(board[r][c], piece.side)) {
                    moves.push([r, c]);
                }
            });
            break;
    }

    return moves;
}

function addKinMoves(moves, row, col, board, isBlack) {
    const direction = isBlack ? -1 : 1;
    const kinMoves = [
        [row + direction, col - 1], [row + direction, col], [row + direction, col + 1],
        [row, col - 1], [row, col + 1],
        [row - direction, col]
    ];
    kinMoves.forEach(([r, c]) => {
        if (r >= 0 && r < 9 && c >= 0 && c < 9 && !isSameSide(board[r][c], PIECES[board[row][col]]?.side)) {
            moves.push([r, c]);
        }
    });
}

function addDiagonalMoves(moves, row, col, board, side) {
    const directions = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
    directions.forEach(([dr, dc]) => {
        for (let i = 1; i < 9; i++) {
            const r = row + dr * i;
            const c = col + dc * i;
            if (r < 0 || r >= 9 || c < 0 || c >= 9) break;
            if (board[r][c]) {
                if (!isSameSide(board[r][c], side)) {
                    moves.push([r, c]);
                }
                break;
            }
            moves.push([r, c]);
        }
    });
}

function addStraightMoves(moves, row, col, board, side) {
    const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    directions.forEach(([dr, dc]) => {
        for (let i = 1; i < 9; i++) {
            const r = row + dr * i;
            const c = col + dc * i;
            if (r < 0 || r >= 9 || c < 0 || c >= 9) break;
            if (board[r][c]) {
                if (!isSameSide(board[r][c], side)) {
                    moves.push([r, c]);
                }
                break;
            }
            moves.push([r, c]);
        }
    });
}

function isSameSide(pieceKey, side) {
    if (!pieceKey) return false;
    return PIECES[pieceKey].side === side;
}
