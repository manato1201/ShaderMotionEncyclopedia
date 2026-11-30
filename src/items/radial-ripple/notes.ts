/* 中心から広がる波紋 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/radial-ripple.glsl|.hlsl・houdini/radial-ripple/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "中心の柱が持ち上がると、その輪がひと呼吸遅れて外へ移り、同心円の山と谷が床を広がっていく。外へ行くほど山が低くなり、角のあたりではほとんど揺れない。持ち上がった柱だけが差し色に染まるので、山の輪が見やすい。off では 289 本が一枚の板のようにそろって上下する。",
  caution: "波長 λ を柱の間隔に近づけると、隣どうしの位相がほぼ 1 周ずれて模様がちらつく(縞が逆に流れて見える)。柱の間隔の 4 倍以上を目安にする。減衰が弱いと外周まで同じ高さで揺れ、起点が分かりにくい。周期 T とループの秒数は、ループが T の整数倍になるようにそろえる。",
  tips: [
    "遅れは距離に比例させる(r / λ 周期)。λ が波の山と山の間隔になる",
    "減衰は e^(−r/D)。D を格子の半分ぐらいにすると、外周で静かに消える",
    "UI の並び(カードやアイコン)では、高さの代わりに出てくる時刻や拡大率に同じ遅れを当てる",
    "数が多いときは InstancedMesh か頂点シェーダーで動かし、描画呼び出しを 1 回にする",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "デモは createRippleGrid で InstancedMesh を作り、update(t, on) で各柱の行列(縦の倍率)と色を書き換えているだけ。off は rippleHeight の遅れと減衰を外し、全部が同じ sin で動く。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "格子の位置を gl_InstanceID から求め、高さを頂点シェーダーで決める例(CPU で行列を書き換えない)。デモでは使っていないので、検証は最小の舞台で球を 11 × 11 個インスタンス描画し、時間を進めると絵が変わることを確かめている。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "SV_InstanceID から格子の位置を求める。dxc で vs_6_0 / ps_6_0 としてコンパイルを確認。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Grid SOP(Primitive Type: Points、Rows・Columns 17、Size 5.76)で床に点を並べる",
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、amplitude・wavelength・period・decay・base をスペアパラメータで出す",
        "Box SOP(Size 0.3 × 1 × 0.3、Center Y 0.5 で底を y = 0 に)を Copy to Points の左、ラングルを右の入力につなぐ。scale 属性で縦に伸び縮みする",
      ],
      notes: "hython(Houdini 22.0)で組み、289 点の h が式と一致すること、1 周期の間の最大の高さが中心 0.35 から遠いほど小さくなり、角では e^(−r/D) 倍になること、箱が 289 個コピーされて底が床より下に出ないことを確かめている(houdini/radial-ripple/build.py)。",
      verified: true,
    },
  },
};
export default notes;
