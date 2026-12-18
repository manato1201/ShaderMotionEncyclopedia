/* 表面に沿った距離による出現(測地距離) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/geodesic-surface-distance-reveal.glsl|.hlsl・houdini/geodesic-surface-distance-reveal/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "暗い石と金色の境目である青緑の発光前線が、管の表面を伝って凹部を回り込む点を見る。直線距離(off)では近いが表面では遠い輪へ前線が飛び火し、境目が管の途中で途切れる。",
  caution: "表面距離の計算はメッシュの解像度に左右され、粗いモデルでは道のりが歪む。事前に焼いておく方法が安定する。",
  tips: ["距離は事前に焼いて安定させる", "飛び火させたい場合は直線距離と使い分ける"],
  methods: {
    three: {
      lang: "ts",
      notes: "GLSL版の表面距離ディゾルブを板に貼る最小構成。uniformはuTime・uLoop・uOn・uFrontWidth。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "結び目曲線を160点サンプリングして最近傍の弧パラメータを表面距離とし、前線を進める。off は種点からの直線距離で、表面では遠い輪へ飛び火する。",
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
        "スペアパラメータ time・loop・on・front_width を出し、time にキーを打つ (on は 1 が技法側、0 が比較側)",
        "Cd と value が書かれるので、レンダーでは Cd を発光に回すと結果が見える",
      ],
      notes: "グリッドの各点でGLSL版と同じ計算をし、value と Cd を書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
