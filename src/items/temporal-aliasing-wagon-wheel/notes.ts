/* 車輪の逆回転(時間的エイリアシング) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/temporal-aliasing-wagon-wheel.glsl|.hlsl・houdini/temporal-aliasing-wagon-wheel/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "背景は前へ流れるのに車輪だけが逆に回る区間と、止まって見える瞬間。赤い目印で実際の向きも追える。",
  caution: "フレームレートを上げると折り返しの条件が変わり、動きぼけで時間積分すると弱まる。シャッター角でも見え方が変わる。",
  tips: ["時間方向の折り返し", "対称性が条件を変える"],
  methods: {
    three: {
      lang: "ts",
      notes: "回転角を24fpsのコマへ丸めて表示する。見かけの回転数はスポーク間隔で折り返して計算する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "加速する車輪の角度を24fpsで標本化してスポークを置く。見かけの回転が止まる・逆転する区間が出る。off は連続角度。",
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
        "スペアパラメータ time・loop・on・fps・spokes を出し、time にキーを打つ (on は 1 が技法側、0 が比較側)",
        "@P が技法の位置へ移り Cd・value・pscale が書かれる。Copy to Points で球を置くと形が見える",
      ],
      notes: "グリッドの各点をGLSL版と同じ計算で技法の位置へ移し、Cd・value・pscale を書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
