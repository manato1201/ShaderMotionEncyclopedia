/* ポスタライズ(階調を減らす) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/posterize.glsl|.hlsl・houdini/posterize/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "夕焼けの空と湖のなめらかな階調が、帯に分かれる。赤・緑・青の各成分が 6 段階へ丸められ、成分ごとに境目の位置がずれるため、帯の数は 6 つより多くなることがある。形そのものは変わらない。",
  caution: "段数が少ないと、もとの絵にない輪郭(バンディング)が目立つ。色ごとに丸めるので、段の境目で色相がずれて見えることがある。",
  tips: [
    "段数は 4〜8 から試す。少ないほどポスターらしくなる",
    "丸める前に少しぼかすと、境目のざらつきが減る",
    "明るさだけを段にして色相を保つ方法もある",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "夕焼けの絵を描画先へ描き、その板に GLSL を掛ける。段数は uniform で変えられる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。floor で近い段へ丸める。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL と同じ計算を、テクスチャ入力のピクセルシェーダーで書いたもの。dxc(vs_6_0 / ps_6_0)でコンパイルを確認した(警告もエラー扱い)。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Sphere を置き、Primitive Type を Polygon Mesh にする(Rows 48・Columns 64)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで steps を出し、段数を変えて比べる",
      ],
      notes: "hython(Houdini 22.0)で組んで cook し、build.py の確認を通した。build.py は cook して Cd 属性と値の範囲を確かめる形にしてある。",
      verified: true,
    },
  },
};
export default notes;
