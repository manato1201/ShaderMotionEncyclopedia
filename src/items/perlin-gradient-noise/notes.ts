/* パーリンノイズ(勾配の補間) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/perlin-gradient-noise.glsl|.hlsl・houdini/perlin-gradient-noise/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "ねじれた輪と球の表面に、山と谷のはっきりしたうねりが出る。値 0 の等高線が差し色で引かれ、山と谷の境が分かる。off の値ノイズと比べると、濃淡の切れ味と方向の偏りの少なさが見える。",
  caution: "隅の勾配を正規化していない簡易版なので、場所によって振幅にばらつきがある。格子点(隅)では必ず 0 になるため、細かくしすぎると格子の癖が出る。",
  tips: ["補間は 6f⁵−15f⁴+10f³ を使うと二階微分までつながり、法線に使っても折れ目が出にくい", "出力は約 −1〜1。色に使うときは 0.5 倍して 0.5 を足す", "向きの乱数はハッシュで作る。表を引く古典的な実装のような明示的な周期はないが、大きな座標ではハッシュの精度に注意する"],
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
