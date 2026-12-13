/* 二重らせんの並び(位相で回す) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/helix-array.glsl|.hlsl・houdini/helix-array/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "2 本の球の列が互いに巻き付きながら上がり、全体が回るところを見る。横木のある段では 2 本が向かい合っていることが分かり、ねじれの向きが読める。",
  caution: "段ごとの角度の進みが大きすぎると、隣の球のつながりが読めなくなる。ここでは 24 段で 2 回転、1 段あたり約 31 度にしている。回転はループ秒数でちょうど 1 回転させると継ぎ目が消える。",
  tips: [
    "角度 = 段の割合 × 回転数 × 360 度 + 時刻の回転で決まる",
    "2 本目は 180 度ずらすだけで二重らせんになる",
    "直線の並びと比較すると、位相のずらしが形を作ることが分かる"
],
  methods: {
    three: {
      lang: "ts",
      notes: "角度 = 段 / 23 × 720° + 時刻 / 8s × 360°。時刻 t と比較の on だけで姿が決まるので、シークしても同じ絵になる。比較の off は直線 2 列の並びにする。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "球を InstancedMesh で 48 個描き、gl_InstanceID から列と行を求めて頂点シェーダーで角度と姿を決める例。デモでは使っていないので、検証は最小の舞台でインスタンス描画し、時間を進めると絵が変わることを確かめている。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "SV_InstanceID から列と行を求め、GLSL と同じ計算をする。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Grid SOP を Points にして 24 × 2 点を間隔 0.16 で並べる",
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、loop・start・spread・duration・reset・cols・rows・spacing をスペアパラメータで出す",
        "Sphere を Copy to Points の左、ラングルを右の入力につなぐ",
        "amount 属性を見ると回転の割合を数値で確かめられる(delay は姿には使わない)",
      ],
      notes: "verify:hlsl と verify:houdini で確認した。build.py は cook して delay の幅と amount の変化、コピー個数を assert する作りにしてある。",
      verified: true,
    },
  },
};
export default notes;
