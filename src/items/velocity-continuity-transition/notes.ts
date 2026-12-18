/* 速度ベクトルの連続性でつなぐ遷移 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/velocity-continuity-transition.glsl|.hlsl・houdini/velocity-continuity-transition/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "場面の境界を越える瞬間に速さや向きが変わらないかを見る。残像が境界をまたいで連続し、運動が一つに読める点も追う。",
  caution: "加速度まで合わせないと、速さが合っていても不自然さが残る場合がある。",
  tips: ["位置だけでなく速度も合わせる", "必要なら加速度も揃える"],
  methods: {
    three: {
      lang: "ts",
      notes: "ボールと昼・夜の背景板の最小構成。境界の前後で速度を保つ軌道を同じ式で計算する。デモ本体は公園と屋上を左右に並べた実景。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "ボールの放物線を2.0秒のカット前後で連続させ、背景だけ昼から夜へ替える最小形。デモ本体は公園と屋上を左右に並べ境界を越える版で、軌道連続の芯は同じ。off はカット/境界で速度や位置が跳ぶ。残像で軌道を比べる。",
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
        "スペアパラメータ time・loop・on・speed_x を出し、time にキーを打つ (on は 1 が技法側、0 が比較側)",
        "Cd と value が書かれるので、レンダーでは Cd を発光に回すと結果が見える",
      ],
      notes: "グリッドの各点でGLSL版と同じ計算をし、value と Cd を書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
