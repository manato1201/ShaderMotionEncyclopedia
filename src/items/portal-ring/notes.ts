/* ポータル — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/portal-ring.glsl|.hlsl・houdini/portal-ring/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では輪の内側が青紫の渦で満たされ、中心へ吸い込まれる流れと縁の強い発光で門が開いて見える。off では石の輪の向こうの景色がそのまま見える。",
  caution: "膜を平らな円盤のまま回すだけだと回転する模様に見える。半径で回転速度を変え、中心ほど速く巻くこと。縁は輪の内側に沿って明るくし、境界を隠す。",
  tips: [
    "極座標(角度・半径)で描くと渦が自然に作れる。角度に半径×定数を足すと螺旋になる",
    "中心は暗く、縁は明るく。明暗の勾配が奥行きを作る",
    "輪の石は止めたまま膜だけ動かすと、門の実在感が増す",
    "粒子を縁から中心へ流すと吸い込みが強く伝わる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "円盤に ShaderMaterial を貼って渦の膜にし、石の輪と柱は通常のメッシュで組む。uOn=0 で膜を消す。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使うソース。uv を極座標に直し、角度を半径と時間でずらして FBM を引くことで渦を作る。",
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
        "Grid(XY 面・2 × 2・33 × 33)を置く(門の膜の面)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・amount・on を出す",
        "Cd が膜の色、f@value が渦の明るさになる",
      ],
      notes: "グリッドの各点で極座標の渦の明るさを計算し、Cd に膜の色、value に明るさを書く。on=0 で明るさが 0 になる。",
      verified: true,
    },
  },
};
export default notes;
