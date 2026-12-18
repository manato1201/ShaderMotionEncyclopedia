/* 隅や窪みが暗くなる環境遮蔽(AO) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/sdf-ambient-occlusion.glsl|.hlsl・houdini/sdf-ambient-occlusion/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "箱同士の隙間、樽や球の接地部、壁の隅の暗さを見る。offでは隅まで明るく、物が浮いて見える。",
  caution: "標本の距離が短いと大きな遮蔽を見落とし、長いと無関係な形まで拾う。",
  tips: ["標本距離は形の規模に合わせる", "暗くなり過ぎないよう強さを制限する"],
  methods: {
    three: {
      lang: "ts",
      notes: "部屋の隅の箱・樽・球について、各頂点から遮蔽物までの距離でAOを焼き、頂点色の有無を切り替える。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuvだけを使う最小再現で、距離場を法線方向に数点標本し、近くの遮蔽物ほど環境光を弱めるAO近似。on=1が「隅や接地部が暗くなり存在感が出る」、on=0が「遮蔽なしで接地部が浮いて見える」。デモの実景そのものではなく、技法の芯の計算だけを取り出した版。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算(距離場を法線方向に数点標本し、近くの遮蔽物ほど環境光を弱めるAO近似)を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。板のuvの最小再現。dxcでコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・on を出し、time にキーを打つ",
        "Cd がそのまま絵になる。レンダーでは発光(エミッション)に回すと板の絵として光る",
      ],
      notes: "グリッドの各点を板のuvとみなす最小再現で、距離場を法線方向に数点標本し、近くの遮蔽物ほど環境光を弱めるAO近似。Cdに絵の色、value/effectにon/offの色の差の大きさを書く。on=0では「遮蔽なしで接地部が浮いて見える」になる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
