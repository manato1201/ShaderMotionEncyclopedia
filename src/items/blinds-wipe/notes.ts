/* ブラインドワイプ(横羽根が順に開く) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/blinds-wipe.glsl|.hlsl・houdini/blinds-wipe/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "上の羽根の左側が先に開き、波面は斜めに進むので、下の羽根の左側は上の羽根の右側より先に開く。羽根の下端の影が残るので、開き切っても羽根の重なりが読める。",
  caution: "羽根の数が多いと帯の境目がちらつき、少ないと単なる横ワイプに見える。対象の高さに対して 5〜9 枚が目安になる。",
  tips: ["帯の順と横の順の配分で、斜めの波面の角度が決まる", "羽根の勾配は上を明るく下を暗くすると、光が上から当たる舞台と合う", "隙間の影は開いた後も薄く残すと、羽根であることが伝わる"],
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
        "「スペアパラメータを作る」ボタンで progress・slats・edge_width を出し、progress にキーを打つ",
        "Cd の縁は 1 を超える色なので、レンダーで発光(エミッション)に回すと光る",
      ],
      notes: "面単位の出現順として同じ field を計算する。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
