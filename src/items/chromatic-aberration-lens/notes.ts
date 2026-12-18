/* レンズの色収差(輪郭の色にじみ) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/chromatic-aberration-lens.glsl|.hlsl・houdini/chromatic-aberration-lens/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "四隅の発光球と柱の輪郭を見る。中心の球はにじまず、周辺ほど色の縁が太いのが倍率色収差の特徴。",
  caution: "色消しレンズは二波長で焦点を合わせる近似である。倍率色収差と軸上色収差は別に扱う。",
  tips: ["周辺で強くする", "赤と青を中心から逆向きにずらすと倍率色収差になる"],
  methods: {
    three: {
      lang: "ts",
      notes: "柱と発光球の実景を描画先へ描き、板で中心からの距離に比例して赤と青を逆向きにずらす。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "景色をR・G・Bで半径比例の倍率差をつけて標本化する。off は倍率差なし。",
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
        "スペアパラメータ time・loop・on・shift を出し、time にキーを打つ (on は 1 が技法側、0 が比較側)",
        "Cd と value が書かれるので、レンダーでは Cd を発光に回すと結果が見える",
      ],
      notes: "グリッドの各点でGLSL版と同じ計算をし、value と Cd を書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
