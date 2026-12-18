/* 折り返す往復ループ(ピンポン) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/ping-pong-palindrome-loop.glsl|.hlsl・houdini/ping-pong-palindrome-loop/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "坂の頂上で玉が跳ばずに向きを変える所を見る。offでは頂上から麓へ瞬時に跳んでループの継ぎ目が見える。",
  caution: "折り返し点で速度の向きが急に変わる。方向性のある動きでは往復が不自然になる。",
  tips: ["方向性の弱い動きに使う", "折り返し付近を緩める"],
  methods: {
    three: {
      lang: "ts",
      notes: "坂道の玉の位相を折り返すのがon、そのまま繰り返して跳ぶのがoff。転がり回転も折り返しで逆向きになる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "玉の位置を三角波の時刻で決めるピンポン再生。残像が往路・復路で同じ軌道を辿る。off は鋸波で跳ぶ。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ計算を定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。dxcでコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "スペアパラメータ time・loop・on・trips を出し、time にキーを打つ (on は 1 が技法側、0 が比較側)",
        "@P が技法の位置へ移り Cd・value・pscale が書かれる。Copy to Points で球を置くと形が見える",
      ],
      notes: "グリッドの各点をGLSL版と同じ計算で技法の位置へ移し、Cd・value・pscale を書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
