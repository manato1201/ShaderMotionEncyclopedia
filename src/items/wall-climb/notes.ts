/* 壁登り — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/wall-climb.glsl|.hlsl・houdini/wall-climb/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "右手、左足、左手、右足の順に掛け替えながら体が上がり、壁に張り付いたまま頂上付近まで登って、同じ順序で降りてくる。",
  caution:
    "手足が同時に動くと這っているように見える。対角の手足を組にし、体重移動は手が掛かった後に遅らせる。",
  tips: [
    "対角の手と足を同時に動かすと安定して見える",
    "体は壁に寄せ、前傾を保つ",
    "登りと下りで同じ掛け替え順序を使うとループがつながる",
    "off の滑り落ちと比べると掛ける動作の役割が分かる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "時刻 t から状態(位置・角度・速さ)を決める関数を置き、デモが人物や物の姿勢へ適用する。on/off で比較の動きを切り替える。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "同じ動きを頂点シェーダーで再現する版。uTime から状態を求めて頂点を動かし、uOn=0 が比較の off。",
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
        "「スペアパラメータを作る」ボタンで time・loop・on・intensity を出し、time にキーを打つ",
        "Cd と fx(効果の強さ)が書かれる。レンダーでは Cd を色・発光に回す",
      ],
      notes: "グリッドの各点に Cd(見た目の色)と fx(効果の強さ)を書く。on を 0 にすると比較の off の状態になる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
