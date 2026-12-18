/* VHSエフェクト — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/vhs-effect.glsl|.hlsl・houdini/vhs-effect/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "夕景の映像の輪郭で色が左右にずれ、細かい走査線と砂嵐のようなノイズが乗る。白いノイズの帯が画面を上へ流れ、その帯の中では映像が横に大きくずれる。下端では映像が折れて明るい線が走る。",
  caution:
    "ノイズを全面に強く掛けると元の映像が読めなくなる。色ずれ・走査線・トラッキング帯・下端の折れ、と要素を分けて弱めに重ねるのがVHSらしくなるコツ。",
  tips: [
    "色ずれは元の映像を赤・緑・青で少しずつ横にずらして引くと一発で出る",
    "トラッキング帯は流れる帯の中だけ横ずれとノイズを強くすると、テープの乱れに見える",
    "行ごとの横揺れはフレーム単位で切り替えると、アナログの不安定さが出る",
    "下端の折れ(ヘッドスイッチング)は明るい線と横ずれで示すと実物らしくなる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "ShaderMaterial に GLSL タブのソースをそのまま渡し、uTime と uOn(比較の on/off)を切り替える。調整できるのは ノイズの量(uNoiseAmt)と トラッキングの乱れ(uTrackingAmt)で、光と霧の uniform はデモの舞台と共有している。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "デモが実際に使うソース。`//== vertex ==` と `//== fragment ==` の見出しで 2 段に分けて渡す。夕景の映像を色ごとに横へずらして引き、走査線・ノイズ・流れるトラッキング帯・下端の折れを重ねる。 uOn = 0 では「きれいな元の映像」になる。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 90・Columns 160 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・on・noise_amt・tracking_amt を出し、time にキーを打つ",
        "Cd がそのまま絵になる。レンダーでは発光(エミッション)に回すと板の絵として光る",
      ],
      notes: "グリッドの各点に Cd(絵の色)と effect(on/off の色の差の大きさ)を書く。on を 0 にすると「きれいな元の映像」になる。",
      verified: true,
    },
  },
};
export default notes;
