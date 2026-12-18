/* シャッター角とモーションブラー — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/shutter-angle-motion-blur.glsl|.hlsl・houdini/shutter-angle-motion-blur/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "車体の後方への伸びと、背景の流れ。伸びの長さは速さと露光時間の積で決まる。",
  caution: "露光を長くすると明るくなりすぎるため絞りや感度の調整が要る。静止した被写体には動きのぼけは生じない。",
  tips: ["フレームレートと合わせて決める", "明るさの調整を忘れない"],
  methods: {
    three: {
      lang: "ts",
      notes: "露光時間に進む距離だけ、薄い車体を後方へ並べて残像にする。背景は流して速さを示す。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "270°・24fpsの露光時間に車が進む距離だけ、過去位置の標本を重ねて伸びを作る。off は瞬間露光で1つだけ。",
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
        "スペアパラメータ time・loop・on・shutter_deg・fps を出し、time にキーを打つ (on は 1 が技法側、0 が比較側)",
        "@P が技法の位置へ移り Cd・value・pscale が書かれる。Copy to Points で球を置くと形が見える",
      ],
      notes: "グリッドの各点をGLSL版と同じ計算で技法の位置へ移し、Cd・value・pscale を書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
