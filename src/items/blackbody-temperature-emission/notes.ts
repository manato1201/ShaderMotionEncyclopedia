/* 熱した金属の温度色(黒体放射) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/blackbody-temperature-emission.glsl|.hlsl・houdini/blackbody-temperature-emission/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "棒の中心が最も明るく白に近く、両端へ赤く暗くなるか。冷める過程で色が赤を経て暗くなるかを見る。",
  caution: "実際の炎は化学発光や煤の量でも色が変わり、黒体近似だけでは合わない場合がある。輝度範囲が広くトーンマッピングが要る。",
  tips: ["温度場と色変換を分ける", "輝度の圧縮と合わせて調整する"],
  methods: {
    three: {
      lang: "ts",
      notes: "温度場 T(x,t) を黒体放射の近似色へ変換し頂点色に書く。明るさは (T/2850)^4 でスケールし、炉の光も連動する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuvだけを使う最小再現で、温度から黒体放射の色(プランク軌跡の近似)と T^4 に比例する明るさを決める。on=1が「温度だけで色と明るさが決まり、白熱から赤熱へ移る」、on=0が「温度によらず一定の橙色に光る」。デモの実景そのものではなく、技法の芯の計算だけを取り出した版。近似の明記: プランク分布の積分ではなく、色温度からRGBへの経験的近似式を使う。明るさはシュテファン・ボルツマンの T^4 比例だけを取り出す。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算(温度から黒体放射の色(プランク軌跡の近似)と T^4 に比例する明るさを決める)を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。板のuvの最小再現。近似の明記: プランク分布の積分ではなく、色温度からRGBへの経験的近似式を使う。明るさはシュテファン・ボルツマンの T^4 比例だけを取り出す。dxcでコンパイル確認済み。",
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
      notes: "グリッドの各点を板のuvとみなす最小再現で、温度から黒体放射の色(プランク軌跡の近似)と T^4 に比例する明るさを決める。Cdに絵の色、value/effectにon/offの色の差の大きさを書く。on=0では「温度によらず一定の橙色に光る」になる。近似の明記: プランク分布の積分ではなく、色温度からRGBへの経験的近似式を使う。明るさはシュテファン・ボルツマンの T^4 比例だけを取り出す。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
