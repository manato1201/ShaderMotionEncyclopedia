/* 値ノイズ(格子の乱数を補間) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/value-noise.glsl|.hlsl・houdini/value-noise/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "球と箱の表面に、雲のような柔らかい濃淡が継ぎ目なく広がり、値 0.5 の等高線だけが差し色で光る。off にすると同じ格子の乱数がそのまま出て、濃淡がマスごとに飛ぶ。補間が何をしているかが一目で分かる。",
  caution: "格子の軸に沿って濃淡が伸びやすく、拡大すると四角い癖が見える。ハッシュの精度が低いと大きな座標で模様が崩れるので、座標は物体の近くの小さい値で取る。",
  tips: ["補間曲線は f²(3−2f) のような両端で傾き 0 のものを使う。直線補間だと格子の境目に折れ目が出る", "等高線は abs(v − 0.5) の小ささで取ると、値の分布を目で確かめる道具になる", "細かさは scale 1 つで決まる。重ねて使うなら fBm の項目へ"],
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
