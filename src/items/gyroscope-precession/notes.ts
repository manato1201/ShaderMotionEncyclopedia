/* ジャイロの歳差(トルクで軸が回る) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/gyroscope-precession.glsl|.hlsl・houdini/gyroscope-precession/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "横向きの軸が、倒れずに水平に回っていく。比較を切ると同じ軸が重力で倒れ落ちる。軸の先の残像が水平な円を描くのも見る（トルクの矢印は描いていない）。",
  caution: "歳差の速さ Ω = τ / (I·ω) は、自転が十分速いときの近似。自転が遅いと軸は倒れながら回る。ここでは I = 0.04、ω = 12.6 rad/s、τ ≈ 0.39 で Ω = 0.785 rad/s(1 回転 8 秒)に合わせてある。",
  tips: [
    "トルク・角運動量・歳差は互いに直角。矢印で示すと向きが読める",
    "自転を速くするほど歳差は遅くなる。速さの比で演出できる",
    "軸の先の残像を残すと、水平に回る円が見える",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "歳差の角度と円盤の自転を時刻の式で返す。比較の off は歳差の代わりに軸を倒す角度を返す。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "円盤の縁の点 12 個をインスタンス描画し、自転と歳差を重ねる例。デモでは使っていないので、検証は最小の舞台で描き、時間を進めると絵が変わることを確かめている。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を SV_InstanceID で行う。 verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Line SOP で 12 点を並べる(円盤の縁の点の種)",
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、loop・count・arm をスペアパラメータで出す",
        "Sphere を Copy to Points の左、ラングルを右の入力につなぐ",
      ],
      notes: "Line SOP の 12 点を円盤の縁の点に割り当てる。build.py は t=0 と t=LOOP で姿が一致し、LOOP/4 で動いていることを確かめる。 verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
