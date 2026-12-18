/* 水底の光の網(コースティクス) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/water-caustics.glsl|.hlsl・houdini/water-caustics/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "底の板に明るい筋の網が現れ、時間で形を変えながら流れる。筋は細胞の境目に沿うので、閉じた網目として見える。",
  caution: "これは屈折の近似で、光源の向きや水深では筋の形が変わらない。本物らしくするには、網の細かさと明るさを場面に合わせて調整する。",
  tips: [
    "大きさの違う網を 2 層重ね、母点を逆向きに回すと、単調な平行移動に見えにくい",
    "筋はべき乗で細くする。線形のままだと曇った模様になる",
    "底の色を青緑に寄せると、水中らしく見える",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "水底の板に GLSL を貼る。uTime に秒を渡すだけで網が流れる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。動く母点からの最短距離と 2 番目の距離の差(F2 − F1)が小さい所を 3 乗して筋にする。母点はループ 1 周で元の位置へ戻る。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "筋の計算は GLSL と同じで、光の計算は簡略化した板のピクセルシェーダー。dxc(vs_6_0 / ps_6_0)でコンパイルを確認した(警告もエラー扱い)。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Sphere を置き、Primitive Type を Polygon Mesh にする(Rows 48・Columns 64)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで scale・time を出し、time を進めると網が流れる",
      ],
      notes: "hython(Houdini 22.0)で組んで cook し、build.py の確認を通した。build.py は cook して Cd 属性と値の範囲を確かめる形にしてある。",
      verified: true,
    },
  },
};
export default notes;
