/* 日の弧と影の回り — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/sun-arc-shadow.glsl|.hlsl・houdini/sun-arc-shadow/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "暗がりから、右の地平に橙の太陽が昇ると、柱の影が左の目盛りの外まで長く伸びる。太陽が奥の高い所を渡るにつれて影は手前へ回りながら縮み、正午の目盛り(橙)の方を向いたときに最も短くなり、午後は右へ回って再び伸び、夕方の橙の光で消える。off では影が一つの向き・長さで止まっている。",
  caution: "地平の近くでは影がとても長くなり、影の範囲(シャドウマップの広さ)からはみ出して途中で切れる。範囲を広げると影がぼやけるので、低い太陽の時間を短くするか、範囲を見て弧を決める。光が地平の下にある間は強さを 0 にしないと、床の下から物を照らしてしまう。",
  tips: [
    "太陽の向きは「傾いた円」の上を回す: d = (cos φ, sin φ·cos λ, −sin φ·sin λ)。λ が大きいほど低い空を通る",
    "影の長さは 高さ / tan(仰角)。仰角 45° で高さと同じ、30° で約 1.7 倍",
    "地平の近くは光を弱く暖かい色に、高いほど白くすると、時刻が色でも読める",
    "ループの頭と尻を両方「夜」にしておくと、つなぎ目で光が飛ぶのが見えない",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "デモは sunAngle で角度 φ を決め、sunDirection の向きへ applySun でキーライト(DirectionalLight)を置き直しているだけ。影は Three.js の影(シャドウマップ)がそのまま描く。ラボの「光の強さ」は効くが、「光の向き」はこの項目では太陽の弧が優先される。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "太陽の向きで照らす色と、影のマップを使わない「平面への影の投影」(uShadowPass = 1 で 2 回目を描く)を 1 つのファイルに入れた例。デモでは使っていないので、検証は最小の舞台(箱の列)で 1 回目だけを描き、時間を進めると絵が変わることを確かめている。",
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
        "Add SOP で柱の先端の 1 点(0, 2.2, 0)を置く",
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、loop・tilt・phi_from・phi_to をスペアパラメータで出す",
        "点は影の先端(床の上)へ動く。sun 属性(太陽の向き)は Distant Light の向きに、shadow_len は影の長さの表示に使える",
      ],
      notes: "hython(Houdini 22.0)で組み、7 つの時刻で shadow_len が 2.2 / tan(仰角) と一致して影の先端が床にあること、南中(φ 90°)で仰角が 60° になり影が +Z へまっすぐ伸びること、朝夕が昼より長く影の向きが西 → 手前 → 東へ回ること、ループの頭が夜(影なし)であることを確かめている(houdini/sun-arc-shadow/build.py)。",
      verified: true,
    },
  },
};
export default notes;
