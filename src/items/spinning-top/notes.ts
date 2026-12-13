/* 独楽の歳差(軸が回る) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/spinning-top.glsl|.hlsl・houdini/spinning-top/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "独楽の軸の先が円を描いて回り、傾きの向きが少しずつ変わる。比較を切ると軸は止まったまま自転だけになり、歳差の有無がはっきりする。軸の先の残像が円になるのも見る。",
  caution: "自転が遅くなると歳差は速くなり、やがて倒れる。ここでは自転 3 回転/s・歳差 1 回転/6 秒と、見やすい尺に落としてある。章動は摩擦で減衰するので、長く回る独楽では消えていく。",
  tips: [
    "自転・歳差・章動を別々の速さで重ねると、独楽らしさが一つの式で書ける",
    "軸の先の残像を残すと、歳差の円が見える",
    "傾きは 15〜20° が読みやすい。大きすぎると倒れる寸前に見える",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "傾き・歳差・章動・自転の角度を時刻の式で返す。比較の off は歳差と章動を止める。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "独楽の縁の点 12 個をインスタンス描画し、自転と歳差を重ねる例（傾きは 18° 固定で、章動は入れていない）。デモでは使っていないので、検証は最小の舞台で描き、時間を進めると絵が変わることを確かめている。",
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
        "Line SOP で 12 点を並べる(独楽の縁の点の種)",
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、loop・count・tilt をスペアパラメータで出す",
        "Sphere を Copy to Points の左、ラングルを右の入力につなぐ",
      ],
      notes: "Line SOP の 12 点を独楽の縁の点に割り当てる（章動なし）。build.py は t=0 と t=LOOP で姿が一致し、LOOP/4 で動いていることを確かめる。 verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
