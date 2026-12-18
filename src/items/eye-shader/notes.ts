/* 目のシェーダー — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/eye-shader.glsl|.hlsl・houdini/eye-shader/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "茶色い虹彩に放射状の繊維と濃い縁(角膜輪)が入り、瞳孔が明るさで開閉する。角膜には窓の反射と小さなハイライトが乗り、視線が跳ぶたびに虹彩がついてくる。off では平らな色の丸になる。",
  caution:
    "虹彩は球面の角度で描くと、視線を動かしても形が崩れない。瞳孔の開閉は虹彩の内側だけをスケールする。白目の血管は薄く、目尻側に寄せると自然。ハイライトは角膜の球面で計算し、虹彩の絵に焼き込まないこと。",
  tips: [
    "虹彩は視線方向との角度で描く。UV で描くと視線移動で歪む",
    "繊維は角度方向のノイズを半径で伸ばすと放射状になる",
    "瞳孔は半径のしきい値。開閉はその値を動かすだけ",
    "角膜の反射は虹彩とは別に、球面の反射で重ねる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "眼球は球 1 つ。視線方向 uGaze と瞳孔半径 uPupilR を update で渡し、まぶた・まつげ・眉は舞台側の小道具。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "デモが実際に使うソース。局所方向と視線の角度で虹彩を描き、繊維・角膜輪・血管・角膜の反射を重ねる。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes:
        "虹彩と瞳孔の描き分けを定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。視線は正面固定。 dxc(SM6.0、警告エラー扱い)でコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 9 × 7、Rows 70・Columns 90 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・effect_on・dilation・wetness を出す",
        "Cd を発光に回すと、虹彩の繊維と瞳孔が見える",
      ],
      notes:
        "グリッドを眼球の正面とみなし、中心からの半径と角度で虹彩・瞳孔・白目を描いて Cd と iris マスクを書く。hython 22.0.506 で build.py を実行して確認済み。",
      verified: true,
    },
  },
};
export default notes;
