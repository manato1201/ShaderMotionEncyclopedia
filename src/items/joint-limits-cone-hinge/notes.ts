/* 肘が逆に曲がらない関節制限 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/joint-limits-cone-hinge.glsl|.hlsl・houdini/joint-limits-cone-hinge/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "全身が見える画角で、右向きの人物が前方下の目標の玉へ伸ばした腕を見る。肩を頂点とする半透明の青緑コーンが腕の可動域、橙色の肘から先の赤い扇と赤い弧が逆向きの禁止領域で、赤い半透明の前腕は制限なしならその中へ折れる姿勢。本体の前腕はまっすぐの延長線(限界)で止まり、青緑の残像前腕2本と可動弧が許容側の曲がりを示す。onでは肩が余分に回って補い、offではコーンと扇と残像が消えて本体自体が逆に折れる。",
  caution: "制限が厳しすぎると目標に届かなくなる。限界で急に止まると動きが硬く見えるため、緩やかな抵抗が有効な場合がある。",
  tips: ["制限は姿勢が破綻しない範囲で設定する", "限界近くでは抵抗を増やす"],
  methods: {
    three: {
      lang: "ts",
      notes: "armPoseAt が肩と肘の角度を位相で駆動し、肘の曲げが負になる分は肩の回転へ振り替える。デモはその姿勢から可動域コーン(半角22°)・禁止領域の扇・逆向き前腕ゴースト・残像前腕・限界の延長線を重ね、肘と肩の角度を実測表示する。コーンと扇は制限の表示で、角度計算そのものは armPoseAt のとおり。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "目標へ伸ばす腕の肘角度を0°で止め、不足を肩で補う。off は肘が逆に折れる。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ計算を定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。dxcでコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "スペアパラメータ time・loop・on・limit_deg を出し、time にキーを打つ (on は 1 が技法側、0 が比較側)",
        "@P が技法の位置へ移り Cd・value・pscale が書かれる。Copy to Points で球を置くと形が見える",
      ],
      notes: "グリッドの各点をGLSL版と同じ計算で技法の位置へ移し、Cd・value・pscale を書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
