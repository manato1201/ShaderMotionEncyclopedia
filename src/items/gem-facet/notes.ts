/* 宝石のファセット — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/gem-facet.glsl|.hlsl・houdini/gem-facet/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "宝石を回すと、面ごとに明るさが切り替わり、ところどころで白い閃光と虹色の色分散が出る。滑らかな球のような連続した陰影ではなく、面の単位で光が跳ねるのがファセットの見え方。",
  caution:
    "本物の宝石は内部反射と屈折で光るので、ここでは面の法線・色分散・閃光で見た目を近似している。面の法線を画面微分で求めると、ジオメトリの法線が滑らかでも面が平らに見えるが、輪郭のギザギザは残る。",
  tips: [
    "面の平らさは画面微分(dFdx/dFdy)の法線で出す。頂点法線に頼らない",
    "閃光は面の ID(量子化した法線)のハッシュで明滅させる。面ごとに位相がずれる",
    "色分散は法線を RGB で少しずらして反射を計算すると虹色のにじみになる",
    "回転は 1 周/ループにすると、閃きの明滅と合わせて継ぎ目なく回り続ける",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "ブリリアントカット風のジオメトリ(8 角形・三角形32枚)を自前で組み、GLSL タブのシェーダーで面ごとに光らせる。比較の off では原石の岩に切り替わる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "デモが実際に使うソース。画面微分の平らな法線、色分散、面ごとの閃光を計算する。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を ddx/ddy を使う形で書いたもの。 dxc(Linux版 v1.10)でコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Sphere を置き、Primitive Type を Polygon Mesh、Rows 8・Columns 8 にする(面の粗い形)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・sparkle・effect_on を出し、time にキーを打つ",
        "Cd を発光に回すと、面ごとの閃光が見える",
      ],
      notes:
        "各点にファセットの色 Cd と閃光 glint を書く。effect_on を 0 にするとくすんだ石の色になる。",
      verified: true,
    },
  },
};
export default notes;
