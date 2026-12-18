/* 共通要素の連続性(同じ物として運ぶ) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/shared-element-continuity.glsl|.hlsl・houdini/shared-element-continuity/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "同じ写真が途切れず移動し、周りの UI が入れ替わる点を見る。",
  caution: "対応が曖昧な要素同士を結ぶと、存在しない同一性を誤認させる。移動距離が長いと追跡自体が負担になる。",
  tips: ["同一性は色・形・内容のどれかで保つ", "結ぶ要素は一度に少数に絞る"],
  methods: {
    three: {
      lang: "ts",
      notes: "写真カードの板を位置・大きさ補間(FLIP)で拡大する最小構成。off は消えて現れる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "写真カードの矩形を一覧位置から詳細位置へ補間するFLIP遷移。off は消えて別の場所に現れる。",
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
        "スペアパラメータ time・loop・on・duration を出し、time にキーを打つ (on は 1 が技法側、0 が比較側)",
        "Cd と value が書かれるので、レンダーでは Cd を発光に回すと結果が見える",
      ],
      notes: "グリッドの各点でGLSL版と同じ計算をし、value と Cd を書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
