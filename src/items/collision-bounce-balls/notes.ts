/* 球の衝突(運動量の受け渡し) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/collision-bounce-balls.glsl|.hlsl・houdini/collision-bounce-balls/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "衝突の瞬間に重い球がぴたりと止まり、軽い球だけが速く飛んでいく。速度の矢印は重い球が消え、軽い球が長く伸びる。比較を切ると二つはすり抜け、衝突がどれだけ動きを変えるかが分かる。",
  caution: "これは完全弾性衝突(反発係数 1)の式で、実際の球では音や変形でエネルギーが減る。質量が等しいときだけ速度がそっくり入れ替わる。回転や摩擦があると接線方向にも速度が移る。",
  tips: [
    "衝突後の速度は保存則の式で先に決められる。数値積分の衝突判定より安定する",
    "重い方が止まる組み合わせにすると、運動量の受け渡しが一目で分かる",
    "速度の矢印を添えると、止まる・飛ぶの理由が数値で読める",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "衝突前後の速度を保存則の式で求め、位置は区間ごとの等速運動で返す。後半は時間を反転してループを閉じる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "二つの球と目印をインスタンス描画し、衝突の前後で速度を切り替える例（衝突後の 0 と 1.8 は固定値で、質量はパラメータにしていない）。デモでは使っていないので、検証は最小の舞台で描き、時間を進めると絵が変わることを確かめている。",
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
        "Line SOP で 6 点を並べる(二つの球と目印の種)",
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、loop・count・v1・v2 をスペアパラメータで出す",
        "Sphere を Copy to Points の左、ラングルを右の入力につなぐ",
      ],
      notes: "Line SOP の 6 点を二つの球と目印に割り当てる。build.py は t=0 と t=LOOP で姿が一致し、LOOP/4 で動いていることを確かめる。 verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
