/* スケッチ風 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/sketch-style.glsl|.hlsl・houdini/sketch-style/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";
const notes: ItemNotes = {
  lookFor: "影の部分にだけ斜めの線が入り、最も暗い所では線が交差して濃くなる。明るい面は紙の色が残り、輪郭は鉛筆でなぞったように濃い。色は薄く残るので、色鉛筆のスケッチに見える。",
  caution: "線を全面に均一に入れると網掛け模様になる。明暗の段で線の有無と交差を決めること、明るい所を紙の白として残すことがスケッチらしさの芯。線が細すぎるとモアレになる。",
  tips: [
    "影の濃さを2段に分け、1段目は斜線、2段目は交差させる",
    "線の座標は物の uv から引くので、表面に沿って線が流れる(画面座標で引くクロスハッチングとは対照的)",
    "輪郭はフレネルで濃くすると鉛筆の線になる",
  ],
  methods: {
    three: { lang: "ts", notes: "静物の各物に同じスケッチシェーダーを色違いで貼る。uOn で滑らかな色とスケッチを切り替える。", verified: true },
    glsl: { lang: "glsl", notes: "明暗から影の段を決め、ワールド座標の斜線と交差線でハッチングし、フレネルで輪郭を濃くする。off では滑らかな陰影になる。", verified: true },
    hlsl: { lang: "hlsl", notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。", verified: true },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 4 × 2.25、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・amount・on を出し、time にキーを打つ",
        "Cd を色として表示し、value で効果の強さの分布を確かめる",
      ],
      notes: "グリッドの各点にスケッチの色を Cd、明るさを value に書く。on を 0 にすると滑らかな色になる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
