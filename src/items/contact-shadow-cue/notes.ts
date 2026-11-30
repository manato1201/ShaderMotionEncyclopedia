/* 接地の影で高さを読む — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/contact-shadow-cue.glsl|.hlsl・houdini/contact-shadow-cue/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "off では球と箱が上下しているのか、奥へ下がっているのか見分けにくい。on にすると真下の床に丸い影が出て、物が上がるほど影が広がって薄くなり、物と影の間に空いたすき間が高さとして読める。球が床に着く瞬間に影が小さく濃く締まるところが要点。",
  caution: "影の位置は真下に固定しているので、斜めから強い光が当たっている舞台では、キーライトの影と向きが食い違って不自然になる。ここではキーライトの影を切って手がかりを 1 つに絞っている。影の板は床より少し上に置き、深度の書き込みを止めないと床とちらつく。",
  tips: [
    "大きさと濃さは高さの一次式で十分に読める。r = r0·(1 + a·h/H)、α = α0·(1 − b·h/H)",
    "影の板は放射状のグラデーション 1 枚を全部の物で使い回す。物ごとに倍率と不透明度だけを変える",
    "影の濃さは床に着く瞬間がいちばん強くなるようにすると、着地の重さが出る",
    "UI の浮き上がり(カードを持ち上げる)にも同じ考え方が使える。影をぼかして広げ、薄くする",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "影は MeshBasicMaterial に丸いグラデーションを貼った板。高さ h から contactShadowAt で倍率と濃さを決める。デモでは球と箱で同じテクスチャを共有し、off では板を隠している。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "影の板を使わず、床のフラグメントで球による遮蔽を解析的に計算する例。被写体の箱を頂点シェーダーで持ち上げ、その中心を球とみなす。デモでは使っていないので、検証は最小の舞台(箱の列)で描き、時間を進めると絵が変わることを確かめている。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算。dxc で vs_6_0 / ps_6_0 としてコンパイルを確認。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Grid SOP で床を作る(Size 4×4、Rows・Columns 81)",
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、loop・max_height・radius・strength をスペアパラメータで出す",
        "球の位置は @Time から決まるので、再生すると影が広がったり締まったりする。Cd を見るか、occ をビジュアライズする",
      ],
      notes: "hython(Houdini 22.0・24fps)で組み、球が床に接する t = 0 では遮蔽のピークが高いときの 3 倍以上濃く、いちばん高い t = 3 秒では半分の濃さの範囲が 2 倍以上広いこと、6 秒で元に戻ることを確かめている(houdini/contact-shadow-cue/build.py)。",
      verified: true,
    },
  },
};
export default notes;
