/* つぶれと伸び(弾む) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/squash-stretch.glsl|.hlsl・houdini/squash-stretch/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "落ちてくる球は地面に近づくほど縦長になり、着いた瞬間に横へ広がって平たくつぶれ、跳ね上がると再び縦に伸びる。いちばん上ではまん丸に戻る。後ろの目盛りの線と比べると、つぶれても横に広がる分だけ量感が保たれているのが分かる。off では同じ高さを硬い玉のように弾む。",
  caution: "縦だけを縮めると、球がしぼんで小さくなったように見える(体積が減る)。横は必ず 1/√sy 倍にする。伸びを強くしすぎると細長い棒のようになり、球に見えなくなる。接地の間は底を地面に付けたまま縮めないと、床にめり込んだり浮いたりする。",
  tips: [
    "体積を保つ: 縦 sy に対して横 sx = sz = 1 / √sy(sx · sy · sz = 1)",
    "伸びは速さに比例させる。頂点(速さ 0)では丸に戻るので、自然に「ため」が生まれる",
    "つぶれは接地の短い時間だけ。全体の 1 割ぐらいの時間で十分に効く",
    "離れる瞬間と着く瞬間は伸びを 1 に戻しておくと、つぶれへの形のつながりが途切れない",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "デモは bouncePose(t, B, on) が返す中心の高さ y と倍率(sy・sxz)を、球の position と scale に入れているだけ。off は形を変えず、接地の間は止まる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "球を InstancedMesh で 3 個描き、gl_InstanceID で強さを 0 / 0.5 / 1 倍にして並べる例。頂点を倍率で縮めたので、法線は倍率で割って直す。デモでは使っていないので、検証は最小の舞台でインスタンス描画し、時間を進めると絵が変わることを確かめている。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を HLSL で書いたもの(rsqrt で 1/√sy)。dxc で vs_6_0 / ps_6_0 としてコンパイルを確認。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Sphere SOP(Primitive Type: Polygon Mesh)を原点に置く(半径 0.32)",
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、radius・height・air・contact・stretch・squash をスペアパラメータで出す",
        "sy 属性(縦の倍率)を残しているので、色や影の大きさにも使える",
      ],
      notes: "hython(Houdini 22.0)で組み、外形(boundingBox)の 3 辺の比の積が頂点・落下の途中・接地の中ほど・上昇の途中のどれでも 1 になること、頂点で丸に戻り、速いところで 1.21 倍に伸び、接地の中ほどで 0.58 までつぶれて底が地面に付いたままであることを確かめている(houdini/squash-stretch/build.py)。",
      verified: true,
    },
  },
};
export default notes;
