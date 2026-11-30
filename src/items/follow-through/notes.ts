/* 遅れてついてくる(フォロースルー) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/follow-through.glsl|.hlsl・houdini/follow-through/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "振り始めでは、根元の棒が先に倒れ、先の節は弓なりに遅れて残る。棒が止まった後も先端の光る玉だけが 20° ほど行き過ぎ、2〜3 回揺れ戻ってから静かに止まる。off では全部が 1 本の棒のように動き、棒と同時にぴたりと止まる。",
  caution: "遅れと揺れを全部の節に同じだけ付けると、ゴムのように伸びて見える。根元ほど硬く(減衰比 1 に近く)、先ほど柔らかくする。揺れ戻しが長すぎると次の動きと重なるので、次に動き出すまでに収まる減衰にする。ここでは重力は考えていない(棒の先の飾りや尻尾、アンテナのような物の見え方)。",
  tips: [
    "節 k の角度 = 目標の変化 × spring(t − 時刻 − k·遅れ)。ばねの段階応答は解析解なので t だけで決まる",
    "根元は減衰比 1(行き過ぎない)、先へ行くほど減衰比を下げ、振動数も少し下げる",
    "目標の変化を「段」で与えて応答を足し合わせる(線形なので重ねてよい)。前のループの分も足すと頭と尻がつながる",
    "UI では、パネルが止まった後に中の小さな要素だけを少し遅らせて揺れ戻すと、同じ考え方になる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "節ごとに Group を作り、根元から順に角度を足して位置を決める。off は rigid = true で全部の節が根元と同じ角度になる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "継ぎ目の玉を InstancedMesh で描き、gl_InstanceID 番目の継ぎ目まで節の角度を足し合わせて位置を出す例。デモでは使っていないので、検証は最小の舞台でインスタンス描画し、時間を進めると絵が変わることを確かめている。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "SV_InstanceID までの節を足し合わせる。dxc で vs_6_0 / ps_6_0 としてコンパイルを確認。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Line SOP で 7 点を作る(Points 7。0 番が支点。残りの位置はラングルが決める)",
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、loop・start・move_a_time・move_a・move_b_time・move_b・freq・freq_drop・damp_drop・delay・rod_length・link_length をスペアパラメータで出す",
        "Sphere(Primitive Type: Polygon Mesh)を Copy to Points の左、ラングルを右の入力につなぐ",
      ],
      notes: "hython(Houdini 22.0・24fps)で組み、0.8 秒で棒 −21.0° に対し先端 +30.8°(遅れ)、1.4 秒で先端 −63.9°(行き過ぎ)、3.3 秒で全部の節が −40±1° に収まること、節の長さが保たれること、0 秒と 6 秒で角度が一致することを確かめている(houdini/follow-through/build.py)。",
      verified: true,
    },
  },
};
export default notes;
