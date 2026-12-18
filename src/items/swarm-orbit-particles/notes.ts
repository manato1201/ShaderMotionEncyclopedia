/* 周回する粒の群れ(殻状の軌道) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/swarm-orbit-particles.glsl|.hlsl・houdini/swarm-orbit-particles/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では内側の粒が速く、外側がゆっくり回るため、回転の層が分かれて見える。off では同じ分布でも止まっており、ただの点の殻になる。少数が逆向きに回ることで、全体が固体の円盤に見えなくなる。",
  caution: "角速度は半径で連続に変えるとループの頭と尻で位置が一致しないため、ここでは 12 秒で内側 2 周・外側 1 周の整数周に量子化している。境界の半径 0.65m 付近で速さに段差が出るので、層の境目が気になる場合は境界をぼかす工夫が要る。",
  tips: [
    "角速度を半径の関数にすると、剛体回転ではない渦の層になる",
    "軌道を傾けて重ねると、平らな円盤ではなく殻状の厚みが出る",
    "逆向きの粒を少数混ぜると、全体が 1 枚の円盤に見えなくなる",
    "色を半径で変えると、速さの層と色の層が一致して読みやすくなる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "小さな多面体を InstancedMesh で 900 個描く。軌道は頂点シェーダーの閉じた式。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。uOn = 0 で回転が止まる(比較の off)。",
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
        "「スペアパラメータを作る」ボタンで phase・spin を出す(spin 1)",
        "f@value が軌道半径、Cd が半径による色になる",
      ],
      notes: "build.py はノードを組んで cook し、属性と値の範囲を assert で確かめる作りになっている。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
