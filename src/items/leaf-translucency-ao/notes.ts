/* 葉の透過光と AO — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/leaf-translucency-ao.glsl|.hlsl・houdini/leaf-translucency-ao/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "夕日の逆光で、葉の薄い縁と先が黄緑に透けて光り、葉脈が影として浮かぶ。根元と重なった奥の葉は AO で沈む。off では全部が黒いシルエットになり、葉の重なりも読めない。",
  caution:
    "透過は「視線が光源を向くほど強い」ので、pow(max(dot(V, -L), 0), 指数) が基本形。指数が小さいと全体がぼんやり光って嘘くさくなる。厚みマップ(縁は薄い)を掛けると葉らしくなる。AO は根元・折り目・重なりの 3 つを分けると調整しやすい。",
  tips: [
    "透過量 = pow(max(dot(視線, -光の向き), 0), 3〜6) が基本形",
    "厚みは縁で薄く中心で厚く。透過に (1-厚み) を掛ける",
    "葉脈は透過光の中で影になる。アルベドではなく透過側を暗くする",
    "AO は根元・折り目・インスタンスごとの重なり量を分けて持つ",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "葉は InstancedMesh で 340 枚。重なりの AO 量は属性 aAO で渡す。キーライトを奥に置いて逆光にし、太陽のグローはスプライト。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "デモが実際に使うソース。透過は視線と光の向き、厚み、葉脈の影の積。AO は根元・折り目・重なりの 3 要素。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes:
        "透過と AO の計算を定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。uv は葉の横と長さ。 dxc(SM6.0、警告エラー扱い)でコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 9 × 7、Rows 70・Columns 90 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・effect_on・translucency・ao を出す",
        "Cd を発光に回すと、葉 1 枚の透過と AO の分布が見える",
      ],
      notes:
        "グリッドを葉 1 枚とみなし、中心の葉脈・縁の薄さ・根元の AO から色 Cd と透過量 trans を書く。hython 22.0.506 で build.py を実行して確認済み。",
      verified: true,
    },
  },
};
export default notes;
