/* スプライトアウトライン — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/sprite-outline.glsl|.hlsl・houdini/sprite-outline/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "キャラクターの周りに均一な太さの白い縁と、その外側に暗い縁が付き、背景の夕景から浮き上がる。耳やマフラーの細い部分も縁が途切れず、色がゆっくり水色へ寄る。",
  caution: "太くしすぎると細い部分の隙間が埋まる。近所の読み取り距離はテクスチャの画素数で決まるので、絵の解像度が変わると太さの見え方が変わる。",
  tips: [
    "自分のアルファが 0 で近所のどれかが 1 なら輪郭。8 方向読むと斜めでも途切れない",
    "縁の色を背景と反対にすると視認性が上がる。選択中だけ色を変える使い方も多い",
    "太さは読み取り距離で変える。距離を大きくすると角が丸く太くなる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "キャラクターは Canvas に描いた透明背景の絵で、GLSL タブのシェーダーが近所のアルファから縁を作る。背景は夕景の板。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。8 方向のアルファ読み取りで輪郭を判定する。uOn = 0 で縁なし。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL と同じ計算を全画面三角形で書いた。dxc(Linux 版)で vs_6_0 / ps_6_0 のコンパイルを確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置く(Size 4 × 4・Rows 81・Columns 81)",
        "Attribute Wrangle(Points)を置き、このコードを貼る",
        "「スペアパラメータを作る」ボタンで amount・width を出す",
        "effect が縁の帯(1)・内側(0.5)・外(0)、Cd が表示色",
      ],
      notes: "格子の点ごとに、円の内側かどうかと縁の帯を effect に出す。hython 22.0.506 で build.py を実行して確認済み。",
      verified: true,
    },
  },
};
export default notes;
