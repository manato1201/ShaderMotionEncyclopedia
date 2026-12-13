/* 迷彩模様(ノイズを段に切る) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/camo-pattern.glsl|.hlsl・houdini/camo-pattern/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "球と箱に、輪郭のはっきりした斑点が重なり、段の境目が細く光る。off の切らない濃淡と比べると、しきい値で切るだけで模様の性格が変わることが分かる。",
  caution: "段を増やしすぎると等高線の地図のようになる。色の割合はノイズの分布で決まるので、しきい値は等間隔でなく寄せて調整する。",
  tips: ["段の切り方は floor(v × 段数)。境目を少しぼかすと布らしくなる", "斑点を小さくするには、細かい段のノイズを混ぜる割合を上げる", "色は段ごとに割り当てる。ここでは濃淡の 4 段で表している"],
  methods: {
    three: {
      lang: "ts",
      notes: "ShaderMaterial に GLSL タブのソースをそのまま渡し、毎コマ uPhase に 0 → 2π を入れて模様を漂わせる(ループの頭と尻で同じ絵に戻る)。光と霧の uniform はデモの舞台と共有している。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。pattern() が値と差し色の強さを返し、uOn = 0 で比較用の patternOff() に切り替わる。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL と同じ計算で、霧だけ省略している。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Sphere を置き、Primitive Type を Polygon Mesh にする(Rows 96・Columns 128)",
        "Normal SOP をつなぎ、Add Normals to を Points にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで scale・phase を出す。phase に 0 → 2π のキーを打つと模様が漂って戻る",
      ],
      notes: "GLSL と同じ計算を点ごとに回し、f@value・f@accent と Cd に入れる。build.py は属性の有無、値の範囲、phase を進めると模様が動き 2π で戻ることを assert する。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
