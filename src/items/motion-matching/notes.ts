/* モーションマッチング — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/motion-matching.glsl|.hlsl・houdini/motion-matching/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on ではキャラクターが軌跡の点列に沿って滑らかに曲がり、歩幅と速度が合って足が地面に張り付く。off では向きが 4 方向に切り替わり、歩幅と速度がずれて足が滑る。進路の点が「予測軌跡」を表す。",
  caution: "候補データが少ないと、合う断片がなくて不自然なつなぎになる。検索は姿勢だけでなく未来の軌跡も含めて評価しないと、曲がり始めが遅れる。",
  tips: [
    "評価は「今の姿勢+未来の軌跡」の両方で行う",
    "足の位置と速度を評価に入れると滑りが減る",
    "つなぎ目は短いブレンドで隠す。長すぎるとふわつく",
    "データの質がそのまま動きの質になる。収録範囲が要",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "楕円軌跡を進むマネキンの向きと歩幅を、軌跡の接線と速度に合わせて連続に変える再現で、候補ポーズの検索そのものは行わない。off は向きを 4 方向に量子化する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "主役の箱を軌跡に沿って動かす最小形。off は向きと位置が段階状になる。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Line(2 点)を置く(0 番が主役、1 番が軌跡の先)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで loop・on を出す",
        "Copy to Points で球を置くと、現在位置と予測位置が見える",
      ],
      notes: "2 点のうち主役を軌跡上に置き、value に向きの角度を書く。on=0 で角度が 90° 刻みになる。",
      verified: true,
    },
  },
};
export default notes;
