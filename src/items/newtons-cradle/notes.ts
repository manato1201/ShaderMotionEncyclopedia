/* ニュートンのゆりかご — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/newtons-cradle.glsl|.hlsl・houdini/newtons-cradle/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "左端が落ちて列に当たった瞬間、中央の3個は動かずに右端だけが跳ね上がる。1.0秒ごとに左右が入れ替わり、衝突のたびに全部の球が一列にそろう。全部が一緒に振れる off と比べると、勢いが端から端へ渡る様子がはっきりする。",
  caution:
    "中央の球まで一緒に揺らすと、ただの振り子の列になってしまう。衝突の瞬間に角度が0で角速度が最大になるよう、区間ごとに sin と cos を切り替えるのが要点。なお「運動量が伝わる」だけでは反対端の1個だけが同じ速さで出ることは決まらず、ほぼ弾性衝突として運動エネルギーの保存も効いている(実物では中央の球もわずかに動く)。球同士の間隔は直径より少しだけ広く(半径0.16で間隔0.34)しておくと、静止時に重ならず、衝突らしく見える。",
  tips: [
    "周期2秒を0.5秒の4区間に分け、左端は区間0で落ちて区間3で上がる、右端は区間1で上がって区間2で落ちる、と役割を割り振る",
    "上がる区間は sin、落ちる区間は cos で書くと、衝突点で角度0・角速度最大、頂点で角速度0になる",
    "中央の球は角度0に固定する。微妙に揺らすより、止まっている方が伝わり方が読める",
    "2個同時に持ち上げる形にしたいときは、動く球を端の2個に増やし、反対側も2個跳ねさせる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "角度は cradleAngles(t, on) が5個分を返す。on は周期2秒を4区間に分けた左右交互の振れ、off は全球が同じ角度 A·cos(πt) で振れる。デモは支点のグループをその角度だけ回している。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "球を5個インスタンス描画し、gl_InstanceID で端かどうかを判定して同じ角度式で中心位置を決める例。デモでは使っていないので、検証は最小の舞台でインスタンス描画し、時間を進めると絵が変わることを確かめている。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes:
        "GLSL 版と同じ計算を HLSL で書き、SV_InstanceID で何番目の球かを受け取る。dxc(vs_6_0 / ps_6_0)でコンパイルを確認した(警告もエラー扱い)。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Line SOP で X 方向に5点を並べる(間隔0.34)",
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、amplitude・period・spacing・string_length・pivot_y をスペアパラメータで出す",
        "Sphere(半径0.16)を Copy to Points の左、ラングルを右の入力につなぐ",
      ],
      notes:
        "hython(Houdini 22.0)で組んで cook し、build.py の確認を通した。build.py は衝突時刻(t=0.5)に全球の角度が0になること、端だけが動き中央が止まること、ループの頭と尻で角度が一致することを cook して確かめる形にしてある。",
      verified: true,
    },
  },
};
export default notes;
