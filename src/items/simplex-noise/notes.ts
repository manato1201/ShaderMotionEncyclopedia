/* シンプレックスノイズ(斜めの格子) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/simplex-noise.glsl|.hlsl・houdini/simplex-noise/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "球と箱のうねりが、どの方向にも偏らず均一に広がる。off のパーリンノイズと見比べると、格子の軸に沿った癖の有無が分かる。値 0 の等高線を差し色で引いてある。",
  caution: "実装は長く、定数(1/6・1/3・42 など)を写し間違えると静かに壊れる。2D・3D・4D で定数が違うので、次元を変えるときは式ごと差し替える。",
  tips: ["ゆがみ係数は 3D で 1/3、戻しが 1/6。四面体の頂点は 4 つだけ調べればよい", "法線や変位に使うなら解析的な微分も取れるが、まずは有限差分で足りることが多い", "同じ scale でもパーリンより細かく見えるので、置き換え時は scale を少し下げる"],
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
