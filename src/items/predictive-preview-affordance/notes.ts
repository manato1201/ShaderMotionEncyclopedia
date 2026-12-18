/* 次のカードが覗くUI（横スクロールの予告） — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/predictive-preview-affordance.glsl|.hlsl・houdini/predictive-preview-affordance/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "画面の右端に次の写真カードが少し見えているかを見る。送る動きの途中でも先が読める。",
  caution: "覗きが大きすぎると主役のカードが小さくなる。8-15% 程度が目安。",
  tips: ["端に次を見せるだけで横スクロールが伝わる", "影や段差で重なりを伝えると更に読める"],
  methods: {
    three: {
      lang: "ts",
      notes: "スマートフォンの画面を canvas に描き、カード 5 枚を 1.2 秒ごとに送る。on は次のカードがカード幅の約 13% 覗き、off は画面内に収まって次が見えない。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "カード5枚を覗き幅13%のレイアウトで並べ、1.2秒ごとに1枚送る。off は全幅表示で次のカードが見えない。",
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
        "スペアパラメータ time・loop・on・peek を出し、time にキーを打つ (on は 1 が技法側、0 が比較側)",
        "Cd と value が書かれるので、レンダーでは Cd を発光に回すと結果が見える",
      ],
      notes: "グリッドの各点でGLSL版と同じ計算をし、value と Cd を書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
