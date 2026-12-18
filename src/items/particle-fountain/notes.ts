/* 噴水の粒子(放物線で飛んで落ちる) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/particle-fountain.glsl|.hlsl・houdini/particle-fountain/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では粒が頂点で横へ広がりながら落ち、水盤の縁近くに着水する弧の束になる。off では細い柱のまま上がって消えるので、重力がないことが一目で分かる。弧の頂点では粒が横に流れて見える点にも注目する。",
  caution: "高さ H と寿命を独立に変えると、重力の強さが粒ごとに変わって見える。g = 8H ÷ 寿命² の関係を保つと、大きさの違う粒でも同じ重力に見える。着水の跳ね返りやしぶきは別に足す。",
  tips: [
    "放物線は y = 4H·age(1−age) と書くと、age 0 と 1 で必ず同じ高さに戻る",
    "横の半径を age に比例させると等速運動になり、頂点で粒が詰まって見えない",
    "粒の大きさは sin(π·age) で生まれて消える形にすると、湧き口と着水点が目立たない",
    "色を年齢で白から差し色へ寄せると、水の塊から粒への変化が読める",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "小さな多面体を InstancedMesh で 1400 個描く。位置は頂点シェーダーが番号と uTime から放物線で決める。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。uOn = 0 で横移動が止まり、真上へ上がるだけになる(比較の off)。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL と同じ位置の計算を定数バッファと頂点/ピクセルシェーダーで書いたもの(粒の形の描き方は最小形)。霧は除いている。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Grid(ZX 面・4 × 4・61 × 61)を置く(点が粒の種になる)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで phase・height を出す(height 1)",
        "点が放物線の上に並び、f@value が噴き上がった高さになる",
      ],
      notes: "build.py はノードを組んで cook し、属性と値の範囲を assert で確かめる作りになっている。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
