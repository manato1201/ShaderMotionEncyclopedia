/* 向きの波(棒を斜めに回す) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/rotate-wave-grid.glsl|.hlsl・houdini/rotate-wave-grid/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "回っている途中の棒が斜めを向き、その帯が左奥から右手前へ進むところを見る。回り終わった側は縦向き、まだの側は横向きで、模様が二分される。",
  caution: "棒の長さが間隔より長いと、横向きのときに隣の棒と重なって見える。ここでは長さ 0.62、間隔 0.52 で、横向きでは隣と 0.10 重なる。回転の中心は棒の真ん中に置くこと。",
  tips: [
    "向きの変化は、位置や大きさより模様の変化として強く読める",
    "90 度で止めると横と縦の二つの状態がはっきりする",
    "戻しは 4.7s から全員同時に行うので、模様の境目は往復せず一斉に戻る"
],
  methods: {
    three: {
      lang: "ts",
      notes: "遅れ = (列 + 行) / 10 × 2.2s、角度 = 進み具合 × 90°。時刻 t と比較の on だけで姿が決まるので、シークしても同じ絵になる。比較の off は遅れを 0 にして全部をそろえる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "箱を InstancedMesh で 35 個描き、gl_InstanceID から列と行を求めて頂点シェーダーで遅れと姿を決める例。デモでは使っていないので、検証は最小の舞台でインスタンス描画し、時間を進めると絵が変わることを確かめている。",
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
        "Grid SOP を Points にして 7 × 5 点を間隔 0.52 で並べる",
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、loop・start・spread・duration・reset・cols・rows・spacing をスペアパラメータで出す",
        "Box を Copy to Points の左、ラングルを右の入力につなぐ",
        "delay と amount の属性を見ると、遅れの順番と進み具合を数値で確かめられる",
      ],
      notes: "verify:hlsl と verify:houdini で確認した。build.py は cook して delay の幅と amount の変化、コピー個数を assert する作りにしてある。",
      verified: true,
    },
  },
};
export default notes;
