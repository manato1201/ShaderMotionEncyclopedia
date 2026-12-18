/* 攻撃コンボ — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/attack-combo.glsl|.hlsl・houdini/attack-combo/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では横薙ぎ・逆薙ぎ・叩き込みと向きが変わり、軌跡の弧が残って相手がのけぞる。off では同じ横薙ぎを繰り返すだけになる。段ごとに踏み込みが深くなることで前進の勢いが見える。",
  caution: "全段を同じ速さにすると単調になる。予備動作は短く、振り抜きは速く、最後だけ溜めを長くする。軌跡は振り抜きの瞬間だけ出し、長く残すと画面がうるさくなる。",
  tips: [
    "段ごとに斬撃の向き・高さを変えると連撃として読める",
    "振り抜きは 0.2s 前後まで速くし、止めのポーズで一瞬止める",
    "踏み込みで少しずつ前進すると、相手を追い込む感じになる",
    "最後の一撃は溜めを長く、振りを大きくして締める",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "剣を持ったマネキンの姿勢をキーフレーム補間で決め、軌跡の弧と相手ののけぞりを段に合わせて出す。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "主役の箱を斬撃の踏み込みと回転で動かす最小形。デモと同じ段のタイミングを使う。",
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
        "Line(2 点)を置く(0 番が主役、1 番が相手)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで loop・on を出す",
        "Copy to Points で球を置くと、踏み込みの位置が見える",
      ],
      notes: "2 点のうち主役を踏み込みで動かし、value に剣の角度を書く。on=0 で同じ斬撃の繰り返しになる。",
      verified: true,
    },
  },
};
export default notes;
