/* 転がる球(滑らない条件) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/rolling-ball.glsl|.hlsl・houdini/rolling-ball/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "球の模様が、進む距離にちょうど合う速さで回る。端で止まる瞬間に回転も止まり、戻るときは逆回転になる。比較を切ると球は模様を固定したまま滑り、氷の上のように見える。",
  caution: "回転角は移動距離を半径で割ったもの。半径を変えたら回転も変えないと滑って見える。速く転がすと模様が逆回転に見えるエイリアシングが起きるので、模様は粗く、回転は控えめにする。",
  tips: [
    "回転角 = 移動 / 半径。この一つの式で滑りが消える",
    "模様は太い帯と点など、回転が読み取れる粗いものにする",
    "往復運動では位置の式をそのまま回転に使うと、端で自然に止まる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "位置は正弦の往復、回転角は移動距離を半径で割って返す。比較の off は回転角を 0 にする。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "球 3 個（半径は共通 0.26）をインスタンス描画し、中心の往復だけを表す例。回転はシェーダー側では表していない。デモでは使っていないので、検証は最小の舞台で描き、時間を進めると絵が変わることを確かめている。",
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
        "Line SOP で 3 点を並べる(球 3 個の中心の種)",
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、loop・count・amp をスペアパラメータで出す",
        "Sphere を Copy to Points の左、ラングルを右の入力につなぐ",
      ],
      notes: "Line SOP の 3 点を球 3 個の中心に割り当てる（半径は共通で、回転は表していない）。build.py は t=0 と t=LOOP で姿が一致し、LOOP/4 で動いていることを確かめる。 verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
