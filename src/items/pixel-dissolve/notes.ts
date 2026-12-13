/* ピクセル化して消える — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/pixel-dissolve.glsl|.hlsl・houdini/pixel-dissolve/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "欠ける単位が升目の四角でそろっていることと、欠ける順番が升目ごとの乱数で決まるため場所によってばらつくことを見る。消える境目の升目だけが少し光る。",
  caution: "升目は物体の座標で切るので、物体が回ると升目も一緒に回る。画面のピクセルにそろえた見た目にしたい場合は、画面座標で切る別の作り方が要る。discard を使うため影は別に薄くする必要がある。",
  tips: [
    "升目の座標 floor(pos / cell) をハッシュに通すと、升目ごとに固定の乱数が得られる",
    "升目を小さくするとノイズのディゾルブに近づき、大きくすると塊感が強くなる",
    "境目の升目だけ光らせると、欠けていく進行が読み取りやすくなる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "ShaderMaterial に GLSL タブのソースをそのまま渡す。uProgress を時間で動かすと升目ごとに欠けていく。型検査と verify:render(描画・決定性・舞台裏の独立)を通した。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "WebGL でコンパイル・描画し、uProgress を 0 から 0.6 へ変えると絵が変わる(GLSL 自体に時間の uniform は無い)ことを確認したソース。`//== vertex ==` と `//== fragment ==` の見出しで 2 段に分けて渡す。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を定数バッファ+頂点/ピクセルシェーダーで書いたもの。dxc(vs_6_0 / ps_6_0)でコンパイルを確認した(警告もエラー扱い)。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Sphere を置き、Primitive Type を Polygon Mesh にする(Rows 48・Columns 64)",
        "Attribute Wrangle をつなぎ、Run Over を Primitives にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで progress・cell を出し、progress にキーを打つ",
      ],
      notes: "hython(Houdini 22.0)で組んで cook し、build.py の確認を通した。build.py は組んで cook し、結果を assert で確かめる形にしてある。",
      verified: true,
    },
  },
};
export default notes;
