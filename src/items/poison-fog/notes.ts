/* 毒霧 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/poison-fog.glsl|.hlsl・houdini/poison-fog/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "沼の毒液は中心から渦を巻いて泡が弾け、その上を緑の霧の層が呼吸するように濃淡を変えながら漂う。キノコと胞子の光が霧の中でにじみ、奥の枯れ木が緑に霞む。",
  caution:
    "霧の層は半透明の板なので、カメラが近づくと板の縁や交差が見える。層の縁はアルファを落とし、描画順(renderOrder)を固定すること。本物のボリュームフォグより安いが、真上からは弱い。",
  tips: [
    "霧は 1 枚でなく高さを変えた層を重ねると、厚みと漂いが出る",
    "沼の渦・泡・霧の呼吸の周期をずらすと、単調な繰り返しに見えない",
    "毒らしさは黄緑の発光と暗い周囲のコントラスト。周りを暗く落とすと効く",
    "霧の流れは円運動のオフセットにすると、ループの継ぎ目が出ない",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "沼の円盤と霧の層 5 枚で同じ GLSL を uMode で使い分け、胞子の粒と緑のポイントライトは舞台側で動かす。比較の off では霧が消えて沼もくすむ。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "デモが実際に使うソース。uMode 0 は渦巻く毒液と泡の沼、1 は fbm の濃淡で描く半透明の霧の層。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes:
        "GLSL 版と同じ計算を定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 5 × 5、Rows 80・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・density・effect_on を出し、time にキーを打つ",
        "Cd を発光に回すと、沼と霧の断面が見える",
      ],
      notes:
        "グリッドの各点に色 Cd と霧の濃さ poison を書く簡易版(下が沼、上が霧)。effect_on を 0 にすると霧が消えて沼もくすむ。",
      verified: true,
    },
  },
};
export default notes;
