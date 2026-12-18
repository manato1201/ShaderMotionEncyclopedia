/* ワープ歪曲 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/warp-distortion.glsl|.hlsl・houdini/warp-distortion/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "星が中心の周りを弧を描いて流れ、中心に近づくほど速く回って吸い込まれる。外周はほとんど動かないので、歪んでいる範囲が分かる。",
  caution:
    "全体を一様に回すとただの回転に見える。回転量は中心からの距離で減衰させる。歪みを強くしすぎると星が線になって汚れる。",
  tips: [
    "回転角を exp(-r) で減衰させると中心だけがねじれる",
    "半径方向にも少し縮めると吸い込み感が出る",
    "星の層ごとに明るさを変えると奥行きが残る",
    "時間係数は整数周期で5秒ループに合わせる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "ShaderMaterial に GLSL タブのソースをそのまま渡し、uTime と uOn(比較の on/off)を切り替える。光と霧の uniform はデモの舞台と共有している。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "デモが実際に使うソース。`//== vertex ==` と `//== fragment ==` の見出しで 2 段に分けて渡す。uOn=0 が比較の off。",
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
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 90・Columns 160 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・on・intensity を出し、time にキーを打つ",
        "Cd と fx(効果の強さ)が書かれる。レンダーでは Cd を色・発光に回す",
      ],
      notes: "グリッドの各点に Cd(見た目の色)と fx(効果の強さ)を書く。on を 0 にすると比較の off の状態になる。",
      verified: true,
    },
  },
};
export default notes;
