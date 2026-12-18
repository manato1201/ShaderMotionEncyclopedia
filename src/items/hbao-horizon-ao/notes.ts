/* HBAO(地平線角の遮蔽) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/hbao-horizon-ao.glsl|.hlsl・houdini/hbao-horizon-ao/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "壁と床の際、棚の下、家具の足元ほど暗く沈む点を見る。視点が動いても陰が形に沿って残ることも確認する。",
  caution: "画面空間の情報だけでは厚みの分からない遮蔽を誤判定し、薄い物の裏で暗くなり過ぎる場合がある。",
  tips: ["方向ごとに地平線角を追跡する", "減衰で遠くの遮蔽を弱める"],
  methods: {
    three: {
      lang: "ts",
      notes: "HBAOのフラグメントシェーダーを板に貼る最小構成。深度場に対して地平線角度を計算する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "8方向×6段の深度サンプリングで地平線角度を求め遮蔽率を推定するHBAOの最小実装。深度は手続き的な部屋形状から作る。off は遮蔽なし。",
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
        "スペアパラメータ time・loop・on・radius・strength を出し、time にキーを打つ (on は 1 が技法側、0 が比較側)",
        "Cd と value が書かれるので、レンダーでは Cd を発光に回すと結果が見える",
      ],
      notes: "グリッドの各点でGLSL版と同じ計算をし、value と Cd を書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
