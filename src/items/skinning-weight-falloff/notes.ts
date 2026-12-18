/* スキニングウェイト(関節の滑らかな曲がり) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/skinning-weight-falloff.glsl|.hlsl・houdini/skinning-weight-falloff/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "肘の周りの色の移り変わりと形を見る。onでは色がグラデーションになって曲がりも分散し、offでは色の境目で腕が折れて細くなる。",
  caution: "影響範囲を広げすぎると、動かしたくない部分まで付いてくる。細部の調整には手作業が残る。",
  tips: ["重みの合計は常に1に保つ", "色分け表示でウェイトの分布を確認しながら塗る"],
  methods: {
    three: {
      lang: "ts",
      notes: "腕を17の断面に分け、各断面の位置と色を肘の影響度(ウェイト)で決める。onでは影響度を滑らかに、offでは階段状にして段差を見せる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "関節からの距離で決まる滑らかなウェイトで2つの骨変換を混ぜる線形ブレンドスキニングの芯。offは急な切替で段差が出る。uvを入力に芯の計算を行い、色と変位へ反映する。uOn=0が比較のoff。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。dxcでコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 4 × 2.25、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "スペアパラメータ time・loop・on・amount を出し、time にキーを打つ",
        "Cd が色、value が芯の量になる。on を 0 にすると比較の off になる",
      ],
      notes: "グリッドの各点をuvとして同じ芯の計算を評価し、Cdに色、valueに芯の量、変位を点位置へ書く。on=0が比較のoff。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
