/* 縞模様(周期と境目の締め) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/stripes-pattern.glsl|.hlsl・houdini/stripes-pattern/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "箱と球に、境目のくっきりした縞が巻き付く。off では境目が大きくぼけて波のような濃淡になり、同じ周期関数でも締め方で印象が変わることが分かる。",
  caution: "境目を締めすぎると、遠くで縞がちらつく。画面上の 1 画素が縞の何分の一かを fwidth で測り、ぼかし幅を合わせるのが定石。",
  tips: ["縞の比はしきい値の位置で変える。0.5 で 1:1、0.25 で細い縞になる", "向きは座標の回転で決める。斜め縞は x と y を混ぜるだけ", "境目の線は周期の端からの距離で引ける"],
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
