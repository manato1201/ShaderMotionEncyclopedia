/* fBm の地形(重ねたノイズで高さを作る) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/fbm-terrain-height.glsl|.hlsl・houdini/fbm-terrain-height/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "板が山並みに盛り上がり、高さで色が変わり、高さを 8 等分する等高線が引かれる。off の 1 段だけでは滑らかな丘のままで、on の 5 段では尾根と谷に細かい凹凸が乗る。頂点変位と色は同じ高さ関数を使うが、色側だけ位相で少しずれるので、等高線と山の形は完全には重ならない。",
  caution: "頂点変位なので、板の分割数より細かい凹凸は出ない(ここでは 160×160 分割)。法線は高さの有限差分で作り直さないと、陰影が平らな板のままになる。",
  tips: ["周波数はちょうど 2 倍にせず 2.02 倍にすると、段同士の格子が重ならず癖が減る", "振幅は段ごとに半分。合計が 1 に近づくので出力の範囲が読みやすい", "等高線は fract(h × 本数) で引ける。高さの分布を確かめるのにも便利"],
  methods: {
    three: {
      lang: "ts",
      notes: "ShaderMaterial に GLSL タブのソースをそのまま渡し、毎コマ uPhase に 0 → 2π を入れて色の模様だけを漂わせる(頂点変位は位相で動かず、ループの頭と尻で同じ絵に戻る)。光と霧の uniform はデモの舞台と共有している。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。pattern() が値と差し色の強さを返し、heightAt() の中で uOn により 1 段と 5 段を切り替える(patternOff() は pattern() を呼ぶだけ)。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "色の計算は GLSL と同じだが、霧と頂点変位・法線の作り直しは省略している。verify:hlsl と verify:houdini で確認した。",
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
      notes: "GLSL と同じ計算を点ごとに回し、f@value・f@accent と Cd に入れる。build.py は属性の有無、値の範囲、phase を進めると模様が動き 2π で戻ることを assert する。Houdini 版は高さの値を色と属性で確認する所までで、頂点変位は Three.js / GLSL 側の作り。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
