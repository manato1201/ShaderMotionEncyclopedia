/* 二重の縁が光るディゾルブ — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/edge-glow-dissolve.glsl|.hlsl・houdini/edge-glow-dissolve/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "穴の縁に珊瑚色の広い帯があり、その内側に白い細い芯が走る。比較の off では同じ穴の開き方でも縁がなく、境界の読み取りにくさが分かる。",
  caution: "縁の帯が広すぎると形全体が光って、溶ける前から発光体に見える。明るさが 1 を超える部分はブルームで膨らむので、芯だけを強くする。",
  tips: ["帯は色、芯は白に分けると、熱のグラデーションとして読める", "ノイズの細かさは形の大きさに合わせ、穴が数個から広がる程度にする", "裏面を暗くすると、穴の奥行きと縁の明るさの対比が出る"],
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
        "「スペアパラメータを作る」ボタンで progress・noise_scale・edge_width を出し、progress にキーを打つ",
        "Cd の縁は 1 を超える色なので、レンダーで発光(エミッション)に回すと光る",
      ],
      notes: "面単位の出現順として同じ field を計算する。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
