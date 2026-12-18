/* 過焦点距離(近景から遠景までピント) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/hyperfocal-distance.glsl|.hlsl・houdini/hyperfocal-distance/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "画面下の両隅に大きく写る手前の花と、遠くの雪山の両方を見る。onでは近景の花びらも遠景の稜線も輪郭がはっきりし、offではピント送りに合わせて片方が強くぼけて片方が鮮明になる。",
  caution: "許容できる鮮明さの基準は鑑賞条件で変わる。絞りと焦点距離で過焦点距離は大きく変わる。",
  tips: ["過焦点の半分の距離から無限遠までが被写界深度になる", "風景では絞り込んで過焦点に合わせるのが定石"],
  methods: {
    three: {
      lang: "ts",
      notes: "近景・中景・遠景を3枚の絵の層に分け、各層のぼけ量をピント位置から決める。onでは全層のぼけを0にし、offではピント送りで手前と奥が交互にぼける。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "近景1.2m・中景2.4m・遠景30mの各層について錯乱円に比例するぼけ量を計算し、輪郭の柔らかさに反映する。on は過焦点2.4mに合焦、off は焦点が近景と遠景の間を往復する。",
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
        "スペアパラメータ time・loop・on・hyperfocal を出し、time にキーを打つ (on は 1 が技法側、0 が比較側)",
        "Cd と value が書かれるので、レンダーでは Cd を発光に回すと結果が見える",
      ],
      notes: "グリッドの各点でGLSL版と同じ計算をし、value と Cd を書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
