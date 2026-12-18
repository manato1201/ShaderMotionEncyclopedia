/* セカンダリアクション — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/secondary-action.glsl|.hlsl・houdini/secondary-action/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "体が跳び上がるとポニーテールとマフラーは一瞬遅れて持ち上がり、着地の後も先端だけが揺れ続ける。根元から先へ波が伝わるように節ごとに遅れるのが、固く付いた動きとの違い。",
  caution:
    "遅れを大きくしすぎると、髪や服が主動作から切り離されて別物に見える。主動作の周期に対して遅れは控えめにし、先端ほど振幅を大きくするのが基本。物理シミュレーションでなく位相の遅れだけでも十分に見えることが多い。",
  tips: [
    "付随部分は主動作より位相を遅らせる。遅れ量が「柔らかさ」になる",
    "節ごとに遅れを積み重ねると、根元から先へ波が伝わる揺れになる",
    "マフラーのような軽い物は髪より遅れと振幅を大きくする",
    "着地後に揺れが残る時間を作ると、重さと素材感が出る",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "secondaryState(t, on) がジャンプの高さと髪・マフラーの節位置を返し、デモはカプセルと箱を節に置く。比較の off では遅れを 0 にする。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "頂点シェーダーで部品12点の位置を同じ位相遅れで計算する例。デモでは使わないので、検証は球の列で描く。",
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
        "Geometry の中に Line を置き、Points を 12 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・effect_on を出し、time にキーを打つ",
        "Copy to Points で球を置くと、髪とマフラーの節の遅れが見える",
      ],
      notes:
        "12 点を部品として置き、ジャンプの高さを value に書く。effect_on を 0 にすると遅れが消える。",
      verified: true,
    },
  },
};
export default notes;
