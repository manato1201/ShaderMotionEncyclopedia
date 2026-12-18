/* 窓の霜 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/frost-window.glsl|.hlsl・houdini/frost-window/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";
const notes: ItemNotes = {
  lookFor: "霜は四隅と縁から濃く、中央ほど薄い。結晶の枝は細い線として光り、その下の星と月は霜の濃い所で見えなくなる。8秒かけて霜が少し広がっては戻るので、結晶が育つ呼吸が見える。",
  caution: "霜を画面全体に均一にかけると、ただの白いノイズになる。縁からの距離で濃さを決めることと、中央に澄んだ部分を残すことが窓らしさの芯。枝の線が細すぎるとモアレになる。",
  tips: [
    "縁からの距離に fbm の揺らぎを足すと、霜の前線が自然に波打つ",
    "結晶の枝はボロノイ境界(F2−F1)の細い線で作ると枝分かれらしく見える",
    "霜の下の景色は霜の濃さで沈める。完全に消さず薄く残すとガラスの奥行きが出る",
  ],
  methods: {
    three: { lang: "ts", notes: "窓枠と植木鉢の前にガラスの板を置き、uOn で霜の有無を切り替える。uAmount が霜の到達距離。", verified: true },
    glsl: { lang: "glsl", notes: "板の uv に対して縁からの距離と fbm で霜マスクを作り、ボロノイ境界を結晶の枝として重ねる。off では月と星だけの夜空。", verified: true },
    hlsl: { lang: "hlsl", notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。", verified: true },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 4 × 2.25、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・amount・on を出し、time にキーを打つ",
        "Cd を色として表示し、value で効果の強さの分布を確かめる",
      ],
      notes: "グリッドの各点に夜空と霜の色を Cd、明るさを value に書く。on を 0 にすると澄んだ夜空になる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
