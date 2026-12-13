/* レンガ模様(段ごとにずらす) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/brick-pattern.glsl|.hlsl・houdini/brick-pattern/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "箱の面に、段ごとに半分ずれたレンガが積まれ、目地が差し色で引かれる。レンガごとに濃さが少し違う。off では目地が縦にそろい、ただの格子に見える。",
  caution: "面の向きで座標を選ぶため、角では目地がつながらない。色むらは既にハッシュで付けている。実物らしくするには、さらに欠けや汚れを足す。",
  tips: ["ずらしは段の偶奇 × 0.5。マスの番号を取る前にずらすのが要点", "目地はマス内の端からの距離で引く。横方向は比の分だけ距離を補正する", "濃さはマス番号のハッシュで決めると、同じレンガは常に同じ色になる"],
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
