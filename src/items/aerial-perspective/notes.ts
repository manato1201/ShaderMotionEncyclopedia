/* 空気遠近(遠いほど淡く) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/aerial-perspective.glsl|.hlsl・houdini/aerial-perspective/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "同じ珊瑚色のマネキンが、奥へ行くほど青みがかった灰色に薄れていき、いちばん奥はほとんど空と見分けがつかない。カメラが寄ると、近づいた順に色が戻ってくる。off にすると、奥のマネキンも手前と同じ鮮やかさで、暗い背景から切り抜いたように見えて距離が読みにくい。",
  caution: "霧の色と背景(空)の色がずれていると、遠くの物が空より明るい・暗い灰色の板として浮いてしまう。濃くしすぎると主役まで色が抜けるので、主役の距離で 1 割未満になる濃さから決める。発光する物も霧で沈むので、遠くの光を目立たせたいときは別に足す。",
  tips: [
    "混ぜる割合は距離の関数にする。ここでは FogExp2 と同じ f = 1 − exp(−(σd)²)。実際の大気に近いのは 1 − exp(−σd)",
    "霧の色を背景と同じにすると、遠い物が空に溶ける。少し青く明るい色にすると屋外らしくなる",
    "同じ物を等間隔に並べると、色の変わり方がそのまま距離の目盛りになる",
    "カメラを前後に動かすと、近づく物の色が戻る変化で奥行きがさらにはっきりする",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "デモは createAerial の set(on) で、霧(THREE.FogExp2)と背景を空の色にしているだけ。物の素材は Three.js の標準の物のまま(fog: true)。Three.js の FogExp2 のシェーダーは fogFactor = 1 − exp(−density² · depth²) で、線形の THREE.Fog は smoothstep(near, far, depth) を使う。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "自分の ShaderMaterial で霧を足す例。距離は頂点でビュー空間の長さを取り、ピクセルで混ぜる。デモでは使っていないので、検証は最小の舞台(箱の列)で描き、時間を進めると絵が変わることを確かめている。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を HLSL で書いたもの。dxc で vs_6_0 / ps_6_0 としてコンパイルを確認。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Line SOP で -Z の向きに 7 点を並べる(間隔 3.5)",
        "Color SOP で珊瑚色を Cd に入れる",
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、cam_pos・haze・density をスペアパラメータで出す",
        "haze 属性(霧の割合)は、そのまま透明度や明るさにも使える",
      ],
      notes: "hython(Houdini 22.0)で組み、haze が距離の式 1 − exp(−(σd)²) と一致すること、遠い点ほど haze が増えて Cd の彩度が下がること(先頭 0.1 未満・末尾 0.8 超)を確かめている(houdini/aerial-perspective/build.py)。",
      verified: true,
    },
  },
};
export default notes;
