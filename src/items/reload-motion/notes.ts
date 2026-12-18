/* リロード — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/reload-motion.glsl|.hlsl・houdini/reload-motion/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "銃を少し下げて左手でマガジンを抜き、空のマガジンが残像を引いて地面に落ちる。左手が腰のポーチから新しいマガジンを取って叩き込み、チャージングハンドルを引いてから構えに戻る。手の行き先が常にはっきりしているのが要点。",
  caution:
    "手とマガジンを別々に動かすと、持っているはずのマガジンが手から離れて見える。持っている間はマガジンの位置を手から決めること。落下は等速でなく重力の放物線にすると重さが出る。",
  tips: [
    "動きを「外す・落とす・取る・挿す・引く・構える」の区間に分け、各区間に時刻を割り当てる",
    "マガジンは手に持たれている間、手の位置から決める。離れたら重力で落とす",
    "挿した直後に小さく叩く動きを入れると、装着の確かさが伝わる",
    "銃の傾きと左手の動きを連動させると、片手で支えている感じが出る",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "reloadState(t, on) が区間ごとの手・マガジン・銃の傾きを返し、デモは銃と腕をそれに合わせる。落下だけ放物線。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "頂点シェーダーで部品8点の位置を同じ区間割りで計算する例。デモでは使わないので、検証は球の列で描く。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes:
        "GLSL 版と同じ計算を SV_InstanceID を使う形で書いたもの。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Line を置き、Points を 8 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・effect_on を出し、time にキーを打つ",
        "Copy to Points で球を置くと、手とマガジンの軌跡が見える",
      ],
      notes:
        "8 点を部品として置き、リロード中かどうかを value に書く。effect_on を 0 にすると構えのまま固定される。",
      verified: true,
    },
  },
};
export default notes;
