/* スピードランプ(見せ場でスロー) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/speed-ramping-rate-change.glsl|.hlsl・houdini/speed-ramping-rate-change/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "等しい実時間間隔(0.45秒)の残像8体が同じ跳躍軌跡上に並び、速い助走では青緑で疎に、空中のスローでは橙色で密になること。助走と着地は速く空中だけ遅い。速度線は速い区間だけ出る。off では残像の間隔と色が一定になる。",
  caution: "切り替えが急だと速度の跳びとして目立つ。音や他の要素との同期がずれる。",
  tips: ["切り替え区間を十分に取る", "見せ場の手前で遅くする"],
  methods: {
    three: {
      lang: "ts",
      notes: "倍率の曲線を積分して物語時間を求め、その時間で跳躍を進める。デモは等間隔の残像を倍率で色分けして軌跡上に残す表示で、この計算自体には含まれない。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuvだけを使う最小再現で、再生倍率を時間の関数として切り替え、見せ場だけスローにする。on=1が「跳ぶ瞬間だけ時間が遅くなり板の回転が見える」、on=0が「一定倍率で見せ場が一瞬で過ぎる」。デモの実景そのものではなく、技法の芯の計算だけを取り出した版。近似の明記: 倍率の積分は解析的に扱いやすい区分線形の歪み時間で近似する。スロー区間の倍率は0.16。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算(再生倍率を時間の関数として切り替え、見せ場だけスローにする)を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。板のuvの最小再現。近似の明記: 倍率の積分は解析的に扱いやすい区分線形の歪み時間で近似する。スロー区間の倍率は0.16。dxcでコンパイル確認済み。",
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
      notes: "グリッドの各点を板のuvとみなす最小再現で、再生倍率を時間の関数として切り替え、見せ場だけスローにする。Cdに絵の色、value/effectにon/offの色の差の大きさを書く。on=0では「一定倍率で見せ場が一瞬で過ぎる」になる。近似の明記: 倍率の積分は解析的に扱いやすい区分線形の歪み時間で近似する。スロー区間の倍率は0.16。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
