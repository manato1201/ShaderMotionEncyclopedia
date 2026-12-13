/* 横の帯がずれて集まる出現 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/slice-reveal.glsl|.hlsl・houdini/slice-reveal/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "下の帯から順に、左右交互に滑り込んで球が組み上がる。滑り込み始めた帯ほど縁が強く光り、着くと消えるので、積み上がる順番が追える。",
  caution: "帯の境界では頂点が割れていないので、ずれている間は面が引き伸ばされて見える。帯の境目に細い隙間を空けると、引き伸ばしが目立たない。",
  tips: ["ずれの向きは帯ごとに交互にすると、左右の釣り合いが取れる", "遅延は下から上へ増やし、最後の帯で形が締まるようにする", "帯の数は 7〜11 段が、帯と形の両方が読める"],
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
        "「スペアパラメータを作る」ボタンで progress・bands・edge_width を出し、progress にキーを打つ",
        "Cd の縁は 1 を超える色なので、レンダーで発光(エミッション)に回すと光る",
      ],
      notes: "面単位の出現順として同じ field を計算する。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
