/* 線が描かれて形になる — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/line-draw-reveal.glsl|.hlsl・houdini/line-draw-reveal/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "光る先端がらせんをなぞって進み、描かれた線が後ろに残る。先端だけが明るいので、描く向きと速さがそのまま読める。",
  caution: "長さ方向の座標は管の作り方に依存する。曲線の点の間隔が不均一だと、描く速さが場所によって変わるので、等間隔に取り直す。",
  tips: ["先端の光は幅を狭く明るくすると、ペン先らしくなる", "始点に小さな印を置くと、描き始めの位置が迷わない", "線の太さは画面上で 3 ピクセル以上を保つと途切れて見えない"],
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
        "「スペアパラメータを作る」ボタンで progress・turns・edge_width を出し、progress にキーを打つ",
        "Cd の縁は 1 を超える色なので、レンダーで発光(エミッション)に回すと光る",
      ],
      notes: "Houdini 版は管の長さ方向の描画は再現せず、球の面をらせん状の順で消す近似で、field は 0.02〜0.98 に寄せてある。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
