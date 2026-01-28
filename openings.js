// 将棋定跡データベース
// 座標は [行, 列] で表現（0-8）

const OPENINGS = {
    kakugawari: {
        name: '角換わり',
        description: '相居飛車の代表的な戦型。角を交換し合う戦いが特徴です。',
        moves: [
            { from: [6, 6], to: [5, 6], side: 'black', description: '▲7六歩 - 角道を開ける基本の一手' },
            { from: [2, 2], to: [3, 2], side: 'white', description: '△3四歩 - 角道を開ける' },
            { from: [6, 7], to: [5, 7], side: 'black', description: '▲2六歩 - 飛車先の歩を突く' },
            { from: [2, 7], to: [3, 7], side: 'white', description: '△8四歩 - 飛車先の歩を突く' },
            { from: [5, 6], to: [4, 6], side: 'black', description: '▲7五歩 - 角交換を狙う' },
            { from: [3, 7], to: [4, 7], side: 'white', description: '△8五歩 - 飛車先を伸ばす' },
            { from: [7, 1], to: [4, 4], side: 'black', description: '▲7七角 - 角を活用' },
            { from: [1, 1], to: [4, 4], side: 'white', description: '△2二銀 - 角を守る' },
            { from: [4, 4], to: [1, 1], side: 'black', description: '▲2二角成 - 角交換!' },
            { from: [4, 4], to: [1, 1], side: 'white', description: '△同銀 - 角を取る' },
        ]
    },

    yagura: {
        name: '矢倉',
        description: '相居飛車の格調高い戦型。王を矢倉囲いに組む戦いです。',
        moves: [
            { from: [6, 6], to: [5, 6], side: 'black', description: '▲7六歩 - 角道を開ける' },
            { from: [2, 2], to: [3, 2], side: 'white', description: '△3四歩 - 角道を開ける' },
            { from: [6, 5], to: [5, 5], side: 'black', description: '▲6六歩 - 矢倉を目指す' },
            { from: [2, 7], to: [3, 7], side: 'white', description: '△8四歩 - 飛車先の歩を突く' },
            { from: [7, 7], to: [6, 7], side: 'black', description: '▲7八銀 - 銀を上がる' },
            { from: [1, 2], to: [2, 2], side: 'white', description: '△6二銀 - 銀を上がる' },
            { from: [8, 6], to: [7, 6], side: 'black', description: '▲7七銀 - 銀を進める' },
            { from: [2, 2], to: [3, 3], side: 'white', description: '△5四歩 - 中央を厚くする' },
            { from: [8, 4], to: [7, 4], side: 'black', description: '▲4八銀 - 銀を矢倉へ' },
            { from: [1, 3], to: [2, 3], side: 'white', description: '△5二金右 - 金を上がる' },
        ]
    },

    gokigen: {
        name: 'ゴキゲン中飛車',
        description: '振り飛車の人気戦法。中央に飛車を振って戦います。',
        moves: [
            { from: [6, 6], to: [5, 6], side: 'black', description: '▲7六歩 - 角道を開ける' },
            { from: [2, 2], to: [3, 2], side: 'white', description: '△3四歩 - 角道を開ける' },
            { from: [6, 5], to: [5, 5], side: 'black', description: '▲6六歩 - 中央の歩を突く' },
            { from: [2, 4], to: [3, 4], side: 'white', description: '△5四歩 - 中飛車を目指す' },
            { from: [7, 7], to: [6, 7], side: 'black', description: '▲7八銀 - 銀を上がる' },
            { from: [1, 7], to: [4, 4], side: 'white', description: '△5五歩 - 中央を制する' },
            { from: [5, 5], to: [4, 5], side: 'black', description: '▲同歩 - 歩を取る' },
            { from: [1, 4], to: [4, 4], side: 'white', description: '△5二飛 - ゴキゲン中飛車完成!' },
        ]
    },

    shikenbisha: {
        name: '四間飛車',
        description: '振り飛車の基本戦法。四間に飛車を振って戦います。',
        moves: [
            { from: [6, 6], to: [5, 6], side: 'black', description: '▲7六歩 - 角道を開ける' },
            { from: [2, 2], to: [3, 2], side: 'white', description: '△3四歩 - 角道を開ける' },
            { from: [6, 5], to: [5, 5], side: 'black', description: '▲6六歩 - 飛車を振る準備' },
            { from: [2, 7], to: [3, 7], side: 'white', description: '△8四歩 - 飛車先の歩を突く' },
            { from: [7, 7], to: [6, 6], side: 'black', description: '▲6八飛 - 飛車を振り始める' },
            { from: [1, 2], to: [2, 2], side: 'white', description: '△6二銀 - 銀を上がる' },
            { from: [6, 6], to: [6, 5], side: 'black', description: '▲4八飛 - 四間飛車完成!' },
            { from: [2, 2], to: [3, 3], side: 'white', description: '△5四歩 - 中央を厚くする' },
            { from: [8, 7], to: [6, 7], side: 'black', description: '▲6八銀 - 美濃囲いを目指す' },
            { from: [1, 3], to: [2, 3], side: 'white', description: '△5二金右 - 金を上がる' },
        ]
    }
};

// 座標を将棋の記法に変換
function toShogiNotation(row, col) {
    const colNames = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
    const rowNames = ['一', '二', '三', '四', '五', '六', '七', '八', '九'];
    return colNames[8 - col] + rowNames[row];
}

// 手を将棋の記法で表示
function formatMove(move) {
    const from = toShogiNotation(move.from[0], move.from[1]);
    const to = toShogiNotation(move.to[0], move.to[1]);
    return `${from}${to}`;
}
