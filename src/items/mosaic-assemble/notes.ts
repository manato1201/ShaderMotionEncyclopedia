/* モザイクの小片が集まって形になる — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/mosaic-assemble.glsl|.hlsl・houdini/mosaic-assemble/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "小片が場所によらない順番で現れ、半分ほどで形の輪郭が読め始める。小片の境界の影が残るので、組み上がった後もタイルの質感が分かる。",
  caution: "小片の境界で法線が割れるわけではないので、平らなタイルの集まりには見えない。境界の影と縁の光で小片らしく見せている点に注意する。",
  tips: ["分割は形の大きさに対して 7〜11 が、小片と形の両方が読める", "順番の乱数は小片の座標のハッシュにすると、毎回同じ並びで再現できる", "境界の影は弱めにし、出現の縁の光を主役にする"],
  methods: {
    three: {
      lang: "ts",
      notes: "ShaderMaterial に GLSL タブのソースをそのまま渡す。uProgress を時間で動かすだけでループし、光と霧の uniform はデモの舞台と共有している。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。`//== vertex ==` と `//== fragment ==` の見出しで 2 段に分けて渡す。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL と同じ計算(霧は除く)。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Sphere を置き、Primitive Type を Polygon Mesh にする(Rows 48・Columns 64)",
        "Attribute Wrangle をつなぎ、Run Over を Primitives にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで progress・cells・edge_width を出し、progress にキーを打つ",
        "Cd の縁は 1 を超える色なので、レンダーで発光(エミッション)に回すと光る",
      ],
      notes: "面単位の出現順として同じ field を計算する。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
