/* 髪の二重ハイライト(マルシュナー) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/marschner-hair-lobes.glsl|.hlsl・houdini/marschner-hair-lobes/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "暗い髪の上に細い白い帯(上)と橙色の帯(下)が離れて並ぶ所を見る。光が回ると2本が間隔を保って上下し、逆光では透過の帯が強まる。offでは白い帯1本だけになる。",
  caution: "毛一本の円柱近似であり、束の自己影は別に扱う必要がある。",
  tips: ["二本の帯を分ける", "逆光で透過を見る"],
  methods: {
    three: {
      lang: "ts",
      notes: "暗い髪束の上に、接線ベースの変調を掛けたガウス帯を高さをずらして2本描くシェーダー(近似: マルシュナーの散乱関数の積分ではなく、R/TRT各ローブを位置のずれた帯で表す)。逆光の度合いで TRT と TT を強める。背中の髪をカメラへ向けて見せる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuvだけを使う最小再現で、髪の表面反射(R)と内部透過(TT)の2つのローブを、角度のずれた帯として重ねる。on=1が「白い帯と色の付いた帯がずれて2本現れる」、on=0が「単一のハイライト帯だけになる」。デモの実景そのものではなく、技法の芯の計算だけを取り出した版。近似の明記: マルシュナーの散乱関数の積分ではなく、R/TT/TRT各ローブを角度位置のずれたガウス帯で表す最小形。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算(髪の表面反射(R)と内部透過(TT)の2つのローブを、角度のずれた帯として重ねる)を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。板のuvの最小再現。近似の明記: マルシュナーの散乱関数の積分ではなく、R/TT/TRT各ローブを角度位置のずれたガウス帯で表す最小形。dxcでコンパイル確認済み。",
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
      notes: "グリッドの各点を板のuvとみなす最小再現で、髪の表面反射(R)と内部透過(TT)の2つのローブを、角度のずれた帯として重ねる。Cdに絵の色、value/effectにon/offの色の差の大きさを書く。on=0では「単一のハイライト帯だけになる」になる。近似の明記: マルシュナーの散乱関数の積分ではなく、R/TT/TRT各ローブを角度位置のずれたガウス帯で表す最小形。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
