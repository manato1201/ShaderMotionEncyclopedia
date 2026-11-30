/* リサージュの群れ — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/lissajous-swarm.glsl|.hlsl・houdini/lissajous-swarm/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では箱が門を前後からくぐり、上下・左右に別々のリズムで揺れながらすれ違う。速く小刻みに揺れる個体とゆったり大きく回る個体が混ざるので、群れの中に流れが生まれる。紫の先頭の 1 匹を追うと、12 秒で元の位置に戻ってくる。off は全員が 1 本の曲線の上を列になって進む。",
  caution: "周波数を整数にしないと、ループの秒数で元に戻らずに継ぎ目で飛ぶ。比を大きくしすぎると小刻みな折り返しが増えて虫の羽音のように見える。軌道はぶつかりを考えていないので、数を増やすと箱どうしが重なる瞬間がある(遠目や小さな物で使う)。",
  tips: [
    "位置は 各軸 = 振れ幅 × sin(周波数 × 2π/ループ × t + 位相) だけ。周波数はループ 1 周あたりの整数回にする",
    "周波数の組は小さな整数(1〜4)から選ぶ。軸ごとに範囲を変えると、進む向きの性格が決まる",
    "向きは同じ式の微分(cos の項)で速度を出し、その向きへ回す",
    "通したい開口や範囲があるなら、振れ幅を開口の半分より小さくするだけで、どの瞬間も外へ出ない",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "InstancedMesh の行列を毎フレーム決める。向きは Matrix4.lookAt で速度の向きへ回す(+Z を進む向きにするため、target は位置 − 速度)。off は全員が同じ (2, 3, 1) の曲線を 1 周の 1/24 ずつの時間差で追う。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "gl_InstanceID からハッシュで周波数の組と位相を選ぶ例。ハッシュは Three.js 版の乱数とは違うので、個々の軌道は同じではない。デモでは使っていないので、検証は最小の舞台で 24 個をインスタンス描画し、時間を進めると絵が変わることを確かめている。",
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
        "Line SOP で 24 点を作る(Points 24。位置はラングルが決める)",
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、loop・seed と、3 成分の amp・center をスペアパラメータで出す",
        "Box(Size 0.09 × 0.07 × 0.22。デモの箱は角丸の 0.11 × 0.08 × 0.27)を Copy to Points の左、ラングルを右の入力につなぐ。N と up で進む向きへ向く",
      ],
      notes: "hython(Houdini 22.0・24fps)で組み、0 秒と 12 秒で全員の位置が一致すること、12 秒ぶん 288 フレームで門の面(|z| < 0.1)を通った 178 回がすべて開口の内側だったこと、周波数の組が 13 種にばらけることを確かめている(houdini/lissajous-swarm/build.py)。",
      verified: true,
    },
  },
};
export default notes;
