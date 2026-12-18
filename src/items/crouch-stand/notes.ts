/* しゃがみと起き上がり — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/crouch-stand.glsl|.hlsl・houdini/crouch-stand/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "しゃがむとき、腰は後ろへ下がり、膝は前へ出て、上体は前に倒れる。足は床に貼り付いたまま動かない。比較を切ると膝が曲がらず、体全体が縦に縮むだけの不自然な動きになる。",
  caution:
    "腰を下げるだけでは膝が床にめり込むか、足が滑る。太ももとすねの長さを守る IK で膝を解くのが要点。深くしゃがむほど上体を倒さないと、重心が後ろに残って転びそうに見える。",
  tips: [
    "足を固定し、腰の位置から膝を IK で解くと、しゃがみの深さが自由に変えられる",
    "腰は真下でなく少し後ろへ落とす。膝が前へ出る分と釣り合う",
    "上体の前傾はしゃがみの深さに比例させる。手は前に伸ばすと荷物に届く",
    "起き上がりはしゃがみより少し速くすると、力の入った感じが出る",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "crouchPose(t, on) が関節の位置を返し、デモはカプセルを関節間に張るだけ。膝は2ボーンIKで解析的に解いている。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "頂点シェーダーで関節15個の位置を同じ式で計算する例。デモでは使わないので、検証は球の列で描く。",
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
        "Geometry の中に Line を置き、Points を 15 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・effect_on を出し、time にキーを打つ",
        "Copy to Points で球を置くと、関節の動きが見える",
      ],
      notes:
        "15 点を関節として置き、しゃがみ具合を value に書く。effect_on を 0 にすると膝を曲げず縦に縮むだけになる。",
      verified: true,
    },
  },
};
export default notes;
