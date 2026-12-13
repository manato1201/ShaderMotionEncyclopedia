/* 積み木の崩れ — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/stack-collapse.glsl|.hlsl・houdini/stack-collapse/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "押し手の球が 1.2-1.8 秒で横から近づいて 1.8 秒で当たり、一番上から 0.28 秒ずつ遅れて倒れ始める。上の物ほど遠くへ散らばり、終了の回転も 82-100° と少しずつ違う。4.2-4.6 秒は崩れたまま静止し、4.6-6.0 秒は逆再生で積み直して循環する。",
  caution:
    "物理シミュレーションではなく、開始姿勢と終了姿勢を補間する作りなので、途中で物同士が当たる感じは出ない。終了姿勢を先に決めておくこと。逆再生は 0-4.6 秒を 1.4 秒で戻す約 3.3 倍速なので、積み直しは崩れより速く見える。",
  tips: [
    "倒れ始めを上から 0.28 秒ずつずらすだけで、崩れの順序と方向が読める",
    "終了姿勢は床の上の位置と回転 82-100° の表で決める。個体差があると散らばりらしくなる",
    "補間の途中で 0.05-0.15 の弧を足すと、回転する角が床にめり込まない",
    "逆再生で循環させる場合は、静止の区間(4.2-4.6 秒)を挟むと切り返しが目立たない",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "姿勢は blockPose(i, t, on) が {x, y, rotZ} で返す(i=0 が一番下)。on では 0-1.2 秒静止、1.2-1.8 秒に押し手の球が当たり、1.8-4.2 秒に上から順に倒れ、4.2-4.6 秒静止、4.6-6.0 秒は逆再生で積み直す。off ではずっと立ったままで、押し手も当たらない。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "球を 6 個インスタンス描画し、gl_InstanceID から何番目かを知って、簡略化した同じ姿勢式で位置と回転を決める例(画面に収めるため全体を 0.55 倍)。デモでは使っていないので、検証は最小の舞台でインスタンス描画し、時間を進めると絵が変わることを確かめている。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes:
        "GLSL 版と同じ計算を HLSL で書いたもの。SV_InstanceID で何番目かを受け取る。dxc(vs_6_0 / ps_6_0)でコンパイルを確認した(警告もエラー扱い)。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Line SOP で Y 方向に 6 点を並べる",
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、loop・fallGap・fallDuration・on をスペアパラメータで出す",
        "Box(0.72×0.36×0.72)を Copy to Points の左、ラングルを右の入力につなぐ。回転は orient 属性で渡る",
      ],
      notes:
        "hython(Houdini 22.0)で組んで cook し、build.py の確認を通した。build.py は上の物ほど先に倒れること、崩れた後は床の上で回転が 82-100° であること、off では倒れないこと、ループの頭と尻で姿勢が一致することを assert で確かめる作りになっている。",
      verified: true,
    },
  },
};
export default notes;
