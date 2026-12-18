/* シュリンクラップ投影 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/shrinkwrap-projection-deform.glsl|.hlsl・houdini/shrinkwrap-projection-deform/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "シートが丘の斜面へ張り付いて形を写し取る境目を見る。offでは平らなシートが丘に食い込み、谷では浮く。",
  caution: "凹部では最近点が跳んで投影が不連続になることがある。",
  tips: ["オフセット量で表面から浮かせたまま沿わせられる", "衣装を体型に合わせる用途にも使われる"],
  methods: {
    three: {
      lang: "ts",
      notes: "地形の高さ関数とシート72x48分割を隙間0.045で投影する芯(terrainHeight/sheetHeight)。デモのシートはdemo.tsが組む。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuv上でチェック柄のシートを地形の高さ+隙間0.045へ投影して吸着させる。offは平らなシートが丘に食い込む最小再現。uOn=0が比較のoffで、デモの場面そのものではない。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "スペアパラメータ time・loop・on を出し、time にキーを打つ",
        "Cd に色、value に効果の強さが書かれる",
      ],
      notes: "グリッドの各点でチェック柄のシートを地形の高さ+隙間0.045へ投影して吸着させる。offは平らなシートが丘に食い込むCdとvalueに書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
