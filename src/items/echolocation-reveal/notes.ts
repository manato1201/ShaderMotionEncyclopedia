/* エコロケーション — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/echolocation-reveal.glsl|.hlsl・houdini/echolocation-reveal/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "人物の頭から波面が広がり、近い柱・静物・遠い柱の順に輪郭が青白く光っては沈む。波面が届くまではほぼ真っ暗で、形は光の到達の順序で読める。",
  caution: "波面の厚さを厚くしすぎると全体が光って通常照明と変わらなくなる。残光は短くし、届いていない所は思い切って暗く落とすと到達の順序が読める。",
  tips: [
    "明るさは「音源からの距離」と「波面の半径」の差で決める。差が小さい所が波面の当たった所",
    "波面が過ぎた後の残光は、到達してからの経過で exp 減衰させる",
    "輪郭(フレネル)を少し足すと、面の真ん中より形の縁が読めて洞窟らしくなる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "人物・柱・静物に同じ素材を当て、音源の位置を uniform で渡す。off では通常の陰影、on では波面の到達で光らせる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。音源からの距離と波面半径の差で光らせる。uOn = 0 で通常の陰影。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL と同じ計算を、位置・法線を受ける頂点/ピクセルシェーダーで書いた。dxc(Linux 版)で vs_6_0 / ps_6_0 のコンパイルを確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置く(Size 4 × 4・Rows 81・Columns 81)",
        "Attribute Wrangle(Points)を置き、このコードを貼る",
        "「スペアパラメータを作る」ボタンで amount・radius を出す",
        "effect が波面の明るさ、Cd が青白い表示色",
      ],
      notes: "格子の点ごとに音源からの距離と波面の到達を effect に出す。hython 22.0.506 で build.py を実行して確認済み。",
      verified: true,
    },
  },
};
export default notes;
