/* 市松模様(格子の偶奇) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/checker-pattern.glsl|.hlsl・houdini/checker-pattern/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "箱の各面に市松が張り付き、面ごとに座標の向きが切り替わる。境目は差し色の細線で、格子のゆがみが読み取れる。off の縦縞と比べると、偶奇を 2 方向で取る意味が分かる。",
  caution: "面の向きで座標を選ぶ方法は、斜めの面で模様が伸びる。遠くでは 1 画素に何マスも入り、ちらつくので、fwidth で境目をぼかす対策が要る。",
  tips: ["偶奇は s − 2×floor(s/2) で取る。負の座標でも壊れない", "座標の物差しに使うなら、マスごとに番号や色を変えるとさらに読みやすい", "球では法線の最大成分で面の座標が切り替わる境目が出る。座標系の癖を見るのにも向く"],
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
