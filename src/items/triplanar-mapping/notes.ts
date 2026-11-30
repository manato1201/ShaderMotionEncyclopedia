/* トライプラナー(3 方向から投影) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/triplanar-mapping.glsl|.hlsl・houdini/triplanar-mapping/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "off では箱ごとに模様の大きさが違い、大きな箱ほど模様が引き伸ばされ、面の境で割れ目がぷつりと切れる。on では割れ目の太さと模様の細かさが全部の箱でそろい、角の丸みを回り込んでも途切れない。ラボの「重みを色で見る」を上げると、上を向く面が緑(Y)、横の面が赤(X)と青(Z)になり、丸い角でだけ色が混ざっているのが分かる。",
  caution: "模様を 3 回引くので、テクスチャなら読み込みも 3 倍になる。ワールドの位置で引くと物を動かしたときに模様が滑るので、動く物は物体の座標で引く(このデモは岩を動かさず、カメラだけを回している)。斜め 45° の面では 2 つの投影が半々に重なり、模様がぼやけて二重に見える。法線マップを使うときは、投影ごとに接線の向きを直す必要がある。",
  tips: [
    "重みの指数(鋭さ)は 4〜8 が使いやすい。1 だと混ざる帯が広くぼやけ、大きくすると継ぎ目に近い切り替わりになる",
    "重みは合計で割って 1 にする。割らないと斜めの面だけ明るく(暗く)なる",
    "地形・岩・壁など、UV を開くのが面倒な形や、大きさを変えて使い回す部品に向く",
    "上向きの面だけ別の模様(苔・雪)にしたいときは、Y の重みに別の色を混ぜればよい",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "ShaderMaterial に GLSL タブのソースをそのまま渡す。岩は大きさと向きの違う RoundedBoxGeometry を 6 個積んだもので、全部に同じ 1 つの素材を当てている。光と霧の uniform はデモの舞台と共有している。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。模様は画像の代わりに 2D の手続き的な岩肌(値ノイズの fBm と割れ目)。uTriplanar = 0 で「UV × 2 で貼る」比較用の絵になる。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "dxc で vs_6_0 / ps_6_0 としてコンパイルを確認(警告もエラー扱い)。テクスチャを使うときは Rock() を Texture2D.Sample の 3 回に置き換える。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Sphere を置き、Primitive Type を Polygon Mesh にする(Rows 48・Columns 64)",
        "Normal SOP をつなぎ、Add Normals to を Points にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで sharp・scale を出す。tri_w を Cd に入れ替えると重みの色分けが見られる",
      ],
      notes: "hython(Houdini 22.0)で組んで cook し、重み tri_w の合計がどの点でも 1、真上の点で Y の重みが 1、XY の 45° の点で X と Y がほぼ半々になること、sharp を 4 → 12 にすると重みの最大の平均が上がる(1 方向に寄る)ことを確かめている(houdini/triplanar-mapping/build.py)。模様は VEX の noise に投影した 2D の座標を渡して引いている。",
      verified: true,
    },
  },
};
export default notes;
