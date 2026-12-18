/* アトラクターとリペラー — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/attractor-repeller.glsl|.hlsl・houdini/attractor-repeller/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "粒子は渦を巻きながら中心の光へ吸い寄せられて密度が上がり、限界まで集まると輪の衝撃と一緒に外へ弾き飛ばされる。中心に近いほど速く回るので、吸い込まれる感じが強くなる。",
  caution:
    "本物の物理シミュレーションでは粒子同士の衝突や力の積分が要るが、ここでは半径の倍率を時間で変える解析的な式で見た目を作っている。自由に力を置きたい場合は、速度を積分する方式に切り替える。",
  tips: [
    "引き寄せと反発は、軌道半径の倍率を時間で変えるだけでも表現できる",
    "中心に近いほど角速度を上げると、渦に吸い込まれる感じが出る",
    "集まる→弾ける、の緩急を付けると力の場として読みやすくなる",
    "中心の光と衝撃の輪を連動させると、力の発生源が分かる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "particlePos(i, t, on) が粒子の位置を返し、デモは InstancedMesh に行列を入れる。比較の off では格子に並べる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "頂点シェーダーで粒子300個の位置を同じ式で計算する例。デモでは使わないので、検証は球の列で描く。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes:
        "GLSL 版と同じ計算を SV_InstanceID を使う形で書いたもの。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Line を置き、Points を 300 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・effect_on を出し、time にキーを打つ",
        "Copy to Points で小さな球を置くと、吸い寄せと反発が見える",
      ],
      notes:
        "300 点を粒子として置き、半径の倍率を value に書く。effect_on を 0 にすると格子に並んで止まる。",
      verified: true,
    },
  },
};
export default notes;
