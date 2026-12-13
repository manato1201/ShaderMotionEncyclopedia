/* 格子の線(端からの距離で引く) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/grid-lines-pattern.glsl|.hlsl・houdini/grid-lines-pattern/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "暗い面に方眼の線が差し色で引かれ、5 マスごとに背景が明るい帯になり、大きな区切りも分かる(線そのものは太くならない)。off では交点だけが光り、線と点の作り分けが見える。面のゆがみを読む物差しになる。",
  caution: "線幅を座標の単位で決めると、遠くで線が消えたり太ったりする。画面上で一定の太さにするなら fwidth で割る。",
  tips: ["端からの距離は min(f, 1−f)。これが格子系の模様の基本部品", "大きな区切りは座標を 1/5 にした格子を重ね、背景の明るさを上げるだけ", "線の明るさを距離で落とすと、光る方眼らしくなる"],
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
