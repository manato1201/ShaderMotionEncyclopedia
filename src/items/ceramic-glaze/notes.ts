/* 陶器の釉薬 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/ceramic-glaze.glsl|.hlsl・houdini/ceramic-glaze/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";
const notes: ItemNotes = {
  lookFor: "花瓶の下ほど釉薬が溜まって濃い青緑になり、表面には細かい貫入の網目が入る。光の筋は鋭く細く、回り込む縁では淡く光る。素地ではこの筋も色の溜まりも消えて土の質感になる。",
  caution: "つやだけを上げるとプラスチックに見える。色の溜まり・貫入・垂れの筋といった焼き物固有のむらが釉薬らしさの芯。貫入が濃すぎると割れた器に見える。",
  tips: [
    "釉薬の色は高さで引き、下部に溜める",
    "貫入はボロノイ境界の細い線を薄く重ねる",
    "鏡面反射は指数を高くして細い筋にする",
  ],
  methods: {
    three: { lang: "ts", notes: "旋盤形の花瓶に釉薬のシェーダーを貼る。uOn で素地と釉薬、uAmount でつやの強さを切り替える。", verified: true },
    glsl: { lang: "glsl", notes: "高さによる色の溜まり、ボロノイ境界の貫入、垂れの筋、鋭い鏡面反射を重ねる。off ではマットな素地の色になる。", verified: true },
    hlsl: { lang: "hlsl", notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。", verified: true },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 4 × 2.25、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・amount・on を出し、time にキーを打つ",
        "Cd を色として表示し、value で効果の強さの分布を確かめる",
      ],
      notes: "グリッドの各点に釉薬の色を Cd、明るさを value に書く。on を 0 にすると素地の色になる。",
      verified: true,
    },
  },
};
export default notes;
