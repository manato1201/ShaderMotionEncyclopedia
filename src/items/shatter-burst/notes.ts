/* 砕けて飛び散る — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/shatter-burst.glsl|.hlsl・houdini/shatter-burst/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "1 秒で琥珀色の輪が床に広がると同時に、箱が大小 24 個の破片に割れて四方へ飛ぶ。大きい破片は低く、小さい破片も同じ式で放物線を描き、1〜3 回の 90° 回転を終えたところでちょうど平らに着地して、少し滑って止まる。6 秒からは巻き戻しで破片が集まり、元の箱に戻る。off では同じ勢いで箱が一体のまま跳ね、90° 転がって着地する。",
  caution: "破片どうしのぶつかりは考えていないので、飛ぶ途中や着地の位置で破片が重なることがある。回転の途中の角が着地の直前にわずかに床へ沈むことがある(着地の瞬間には平らになる)。破片の分け方は箱を切り分けるだけなので、割れ目はまっすぐになる。ぎざぎざの割れ目が要るなら、分けた後の形を別に作る。",
  tips: [
    "破片は前もって分けておく。いちばん大きい破片を長い辺で 35〜65% の位置に切ることを繰り返すと、大きさのそろいすぎない破片になる",
    "初速は「破裂の中心から破片の中心への向き × 速さ + 上向き」。速さだけを固定シードでばらつかせる",
    "回転の角速度を 90° × 回数 / 着地までの時間にすると、着地の瞬間に必ず平らな面が下になる",
    "着地の高さは、90° を奇数回回すと縦と横の半分の大きさが入れ替わることに気をつける",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "splitBox が破片の大きさ・初速・回転の軸と回数を決め、pieceState が破裂からの時間で位置と向きを返す。デモでは 6.0〜7.5 秒に経過時間を 0 へ戻して巻き戻しにしている。off は箱 1 個を同じ式で飛ばす。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "破片の位置と向きを gl_InstanceID から頂点シェーダーで決める例。最小の舞台が球のインスタンス描画なので、破片は 4 × 3 × 2 の格子に分けた大きさの楕円体で代用し、初速と回転はハッシュで決めている。デモでは使っていないので、検証はこの舞台で 24 個を描き、時間を進めると絵が変わることを確かめている。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "破片の値(中心・大きさ・初速・回転の軸と回数)は前もって分けて StructuredBuffer で渡す形。dxc で vs_6_0 / ps_6_0 としてコンパイルを確認。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Attribute Wrangle(Run Over: Detail)を入力なしで置き、このコードを貼る。3 成分の size・origin と count・seed(整数)・gravity・speed_min・speed_max・lift・burst・slide・friction をスペアパラメータで出す",
        "Box(既定の 1 × 1 × 1)を Copy to Points の左、ラングルを右の入力につなぐ。v@scale で破片の大きさ、p@orient で向きになる",
      ],
      notes: "Voronoi Fracture SOP(voronoifracture)は Houdini 22.0 にあることを hython で確かめたが、ここでは使わず、分割を VEX の配列で自作している。hython(Houdini 22.0・24fps)で組み、破片 24 個の体積の合計が箱と一致すること、破裂の前は元の箱の形のままであること、4.0 秒で全部の破片が 90° の倍数の向きで着地し、最も低い点が床(y = 0)に乗ること、破片が 2.18 まで飛ぶことを確かめている(houdini/shatter-burst/build.py)。",
      verified: true,
    },
  },
};
export default notes;
