/* 対称模様(壁紙パターン) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/wallpaper-symmetry-groups.glsl|.hlsl・houdini/wallpaper-symmetry-groups/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "モチーフ同士のつながりを見る。onでは隣の花と鏡映しになって継ぎ目が消え、どこを切り取っても同じ秩序がある。offでは向きがばらばらで模様として読めない。",
  caution: "基本領域の端のつながりを誤ると、継ぎ目で模様が途切れる。",
  tips: ["基本領域は対称操作の最小単位で設計する", "壁紙・布・タイルの全面パターンに使える"],
  methods: {
    three: {
      lang: "ts",
      notes: "花のモチーフの距離場をシェーダーで描き、onでは座標を鏡映・回転で折り返して対称模様にし、offではタイルごとにランダムな回転を与える。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "基本領域の原画を鏡映と回転で複製して全面模様を作る壁紙対称の芯。セル内の座標を折り畳んでからモチーフを引く。uvを入力に芯の計算を行い、色と変位へ反映する。uOn=0が比較のoff。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。dxcでコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 4 × 2.25、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "スペアパラメータ time・loop・on・amount を出し、time にキーを打つ",
        "Cd が色、value が芯の量になる。on を 0 にすると比較の off になる",
      ],
      notes: "グリッドの各点をuvとして同じ芯の計算を評価し、Cdに色、valueに芯の量、変位を点位置へ書く。on=0が比較のoff。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
