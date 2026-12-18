/* 電撃アーク — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/electric-arc.glsl|.hlsl・houdini/electric-arc/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "線はまっすぐつながず、途中で大きく折れて枝分かれする。形が 1/12 秒ごとに跳ぶので、滑らかな曲線ではなく「バチバチ」と弾ける放電に見える。周りの明るさも形と一緒に跳ねる。",
  caution:
    "毎フレーム滑らかに変形させると光る紐に見える。形の更新を間引き、明るさも同時に跳ばせること。変位が端点で残ると電極から外れて見えるので、両端では変位を 0 に絞る。",
  tips: [
    "中点変位(区間を割って中点をずらす)で自然な折れ線が作れる",
    "形の更新は 10–15 回/s に間引くと放電らしくなる",
    "白い芯と色のついた外側の 2 重線で、ブルームなしでも光って見える",
    "枝は主線の途中から短く出す。長くしすぎると二重線に見える",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "折れ線の点列を時刻 t の関数として作り、区間ごとに円柱を置いて線にする。形は 1/12 秒ごとのコマ番号で決まるので、同じ t では同じ形になる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "折れ線の各点に球を置くインスタンス描画の例。gl_InstanceID が折れ点の番号で、中点変位と同じハッシュで位置を決める。デモ本体は Three.js 側で同じ点列を円柱でつなぐ。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "折れ線の各点に球を置くインスタンス描画の例(SV_InstanceID が折れ点の番号)。GLSL 版と同じ計算。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 2.8 × 0.4、Rows 5・Columns 25 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・effect_on・amplitude を出し、time にキーを打つ",
        "各行が折れ線の点列になるので、Add SOP で点を順につなぐと放電の線になる",
      ],
      notes: "グリッドの各点を折れ線の点へ移し、P(位置)と Cd(放電の色)、amount(直線からの変位)を書く。effect_on を 0 にすると電極間の直線に戻る。",
      verified: true,
    },
  },
};
export default notes;
