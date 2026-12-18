/* 予告サイン付きのカード出現 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/anticipation-cue-reveal.glsl|.hlsl・houdini/anticipation-cue-reveal/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "予告の点滅と輪の時点で視線が空きスロットへ寄るかを見る。offでは同じ時刻にカードだけが突然現れる。",
  caution: "予告が強すぎると出現そのものの印象が薄れる。予告の意味が伝わらないと単なるノイズになる。",
  tips: ["予告は出現より弱く置く", "間隔は視線が移る分だけ取る"],
  methods: {
    three: {
      lang: "ts",
      notes: "カードの並ぶ画面の中で、空きスロットに予告の点と輪を出してから新着カードを弾ませて現す。時刻はループの位相だけで決まる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "出現位置へ予告リングを先に出し(0.30-0.48)、視線が集まってからカードを出す(0.50-0.62)予告サインの芯。offは予告なしで突然現れる。uvを入力に芯の計算を行い、色と変位へ反映する。uOn=0が比較のoff。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。dxcでコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 4 × 2.25、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "スペアパラメータ time・loop・on・amount を出し、time にキーを打つ",
        "Cd が色、value が芯の量になる。on を 0 にすると比較の off になる",
      ],
      notes: "グリッドの各点をuvとして同じ芯の計算を評価し、Cdに色、valueに芯の量、変位を点位置へ書く。on=0が比較のoff。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
