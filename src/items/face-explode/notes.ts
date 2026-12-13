/* 面ごとに分解 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/face-explode.glsl|.hlsl・houdini/face-explode/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "面は回転せず、法線の向きへ平行に離れていく。中心から放射状に広がるので、隙間から中の中身が見え、組み立て直すと元の多面体にぴたりと戻る。",
  caution: "頂点を共有したままでは面ごとにずらせない。面ごとに頂点を分けた(非インデックスの)ジオメトリと、面ごとの法線を属性として渡すことが前提になる。このデモでは殻は影を落とさず、接触影の濃さだけを分解に合わせて薄くしている。影を落とす場合は、深度用の描画にも同じずらしを入れる必要がある。",
  tips: [
    "面の法線はジオメトリ生成時に三角形ごとに計算して属性に入れる。頂点法線では面が割れて見える",
    "ずらす距離を面ごとに少し変えると破片らしくなるが、分解図としては同じ距離のほうが読みやすい",
    "中身を置いておくと、分解したときに何が中にあるかまで見せられる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "面ごとの法線を属性に入れたジオメトリと、GLSL タブのソースを使う。uExplode を時間で増減させると分解と組み立てを繰り返せる。型検査と verify:render(描画・決定性・舞台裏の独立)を通した。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "WebGL でコンパイル・描画し、uExplode を 0 から 1 へ変えると絵が変わる(GLSL 自体に時間の uniform は無い)ことを確認したソース。`//== vertex ==` と `//== fragment ==` の見出しで 2 段に分けて渡す。",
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
        "Geometry の中に Sphere を置き、Primitive Type を Polygon Mesh にする(Rows 18・Columns 24)",
        "Facet をつなぎ、Unique Points で面ごとに頂点を分ける",
        "Attribute Wrangle をつなぎ、Run Over を Primitives にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで dist・progress を出し、progress にキーを打つ",
      ],
      notes: "hython(Houdini 22.0)で組んで cook し、build.py の確認を通した。build.py は組んで cook し、結果を assert で確かめる形にしてある。",
      verified: true,
    },
  },
};
export default notes;
