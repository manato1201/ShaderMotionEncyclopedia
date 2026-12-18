/* スクリーンスペース反射(SSR) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/ssr-screen-space-reflections.glsl|.hlsl・houdini/ssr-screen-space-reflections/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "濡れた床にネオン看板 4 枚と人物が映り込むこと。off では乾いた床で映り込みが消える。実際のSSRでは画面端で映り込みが途切れる点にも注意する。",
  caution: "画面外の物体は映らない。粗い面では標本が荒れてちらつく。",
  tips: ["深度を辿って当てる", "画面外は映らない"],
  methods: {
    three: {
      lang: "ts",
      notes: "SSRのフラグメントシェーダーを板に貼る最小構成。反射レイを画面空間で辿る。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "手続き的な深度・色場に対して反射レイを画面空間でマーチするSSRの最小実装。画面外は映らない。off は映り込みなし。",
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
        "スペアパラメータ time・loop・on・steps を出し、time にキーを打つ (on は 1 が技法側、0 が比較側)",
        "Cd と value が書かれるので、レンダーでは Cd を発光に回すと結果が見える",
      ],
      notes: "グリッドの各点でGLSL版と同じ計算をし、value と Cd を書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
