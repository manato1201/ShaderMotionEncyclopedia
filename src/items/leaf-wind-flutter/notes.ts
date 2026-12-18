/* 葉のはためき — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/leaf-wind-flutter.glsl|.hlsl・houdini/leaf-wind-flutter/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "on では樹冠全体がゆっくり揺れながら、葉 1 枚ずつが速くはためいて光がちらつく。地面の木漏れ日も一緒に動く。off では葉が固まった模型のように静止する。",
  caution:
    "全部の葉を同じ位相で揺らすと、樹冠がゼリーのように見える。葉ごとに位相をずらし、枝の揺れ(低周波・大振幅)と葉のはためき(高周波・小振幅)を分けること。回転の軸は葉柄(根元)を通すと、葉がちぎれて見えない。",
  tips: [
    "揺れは 2 層: 枝の低周波の揺れ+葉ごとの高周波のはためき",
    "位相は葉ごとの乱数でずらす。揃えるとゼリーになる",
    "回転軸は葉柄を通し、先ほど大きく動かす",
    "法線の向きも揺らすと、光のちらつきが付いてくる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "葉は InstancedMesh で 520 枚。頂点シェーダーが枝の揺れと葉のはためきを重ねる。地面の木漏れ日テクスチャも同じ周期でずらす。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "デモが実際に使うソース。はためきは葉柄を軸にした回転で、先ほど大きく。法線も揺らして光をちらつかせる。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes:
        "はためきの回転と色を定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。 dxc(SM6.0、警告エラー扱い)でコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 9 × 7、Rows 70・Columns 90 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・effect_on・flutter・freq を出し、time にキーを打つ",
        "flutter_amt を葉の回転量に使うと、はためきの分布が見える",
      ],
      notes:
        "グリッドを樹冠とみなし、位置と乱数で位相をずらしたはためき量 flutter_amt と色 Cd を書く。hython 22.0.506 で build.py を実行して確認済み。",
      verified: true,
    },
  },
};
export default notes;
