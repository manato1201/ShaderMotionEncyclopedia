/* 水彩画風 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/watercolor-style.glsl|.hlsl・houdini/watercolor-style/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "輪郭が水のにじんだように波打ち、色の面の縁だけが濃くなる。所々は水が多くて形がゆるみ、紙の粒が全体に乗り、周りには塗り残した紙の白が残る。",
  caution:
    "にじみを強くしすぎると形が読めなくなる。顔料の溜まりは境界の近くでだけ効かせ、面の内側は薄く保つ。紙の粒は明度にだけ乗せ、色相を変えない方が自然になる。",
  tips: [
    "境界の判定にノイズを足すと、にじんだ縁が作れる",
    "縁の濃さは境界からの距離で決めると顔料の溜まりになる",
    "色面ごとに濃淡のむらを入れると、水の量の違いが表れる",
    "紙の白を残す部分(太陽・雲)を決めると水彩らしさが増す",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "デモが実際に使うソース。描き込んだ風景を読む場所のずらし、ミップのぼけ、縁の濃さ、紙の目で水彩にする。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "テクスチャを使わない最小形。風景を式で作って同じ考えの効果を掛ける。`//== vertex ==` と `//== fragment ==` の見出しで 2 段に分ける。",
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
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・amount・on を出し、time にキーを打つ",
        "Cd が色、effect が効果の強さ。on を 0 にすると比較の off の状態になる",
      ],
      notes: "グリッドの各点で色面の境界をノイズでにじませ、縁の顔料の溜まりを Cd に書く。effect は縁の強さ。on を 0 にすると平坦な色面になる。",
      verified: true,
    },
  },
};
export default notes;
