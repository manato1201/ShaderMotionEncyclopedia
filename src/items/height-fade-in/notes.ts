/* 高さで薄れて現れる(柔らかい境目) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/height-fade-in.glsl|.hlsl・houdini/height-fade-in/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "足元から濃くなり、境目の帯では形が半透明に透ける。硬い切り口がないので、伸びて生えるのではなく浮かび上がる印象になる。",
  caution: "半透明の部分は描画順で前後が入れ替わることがある。両面を描くと重なりが濃くなるので、片面に絞り、深度への書き込みを切るのが安全。",
  tips: ["ぼかしの幅は形の高さの 2〜3 割が、柔らかさと進みの両方が読める", "境目に弱い色を足すと、どこまで現れたかが追える", "背景が明るいと薄い部分が消えるので、暗い舞台で使う"],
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
        "「スペアパラメータを作る」ボタンで progress・softness・edge_width を出し、progress にキーを打つ",
        "Cd の縁は 1 を超える色なので、レンダーで発光(エミッション)に回すと光る",
      ],
      notes: "Houdini 版は透明度の帯は再現せず、球の面を高さの順で消す近似で、field は 0.02〜0.98 に寄せてある。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
