/* サインのプラズマ — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/plasma-sine.glsl|.hlsl・houdini/plasma-sine/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "色の帯が球の上を流れ、sin の和の値に応じて色相が回っていく。和が最大の所と最小の所では色の表をちょうど一周して同じ色になるので、明暗ではなく色の移り変わりで模様が読める。単色の比較と見比べると、模様は形ではなく値の和から生まれていることが分かる。",
  caution: "sin の本数と周波数を増やすほど細かくなるが、画面で画素より細かくなるとちらつく。周波数は物体の大きさに対して決め、遠くで見る物では下げる。",
  tips: [
    "時間の係数は整数倍にする。ループの頭と尻で位相がそろい、継ぎ目が出ない",
    "色の表は cos の周期で作ると、値が一周しても色が滑らかにつながる",
    "座標は物体の座標で取る。ワールド座標だと物体を動かしたときに模様が滑る",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "ShaderMaterial に GLSL タブのソースをそのまま渡す。uPhase はループ秒数で割って 2π を掛けた位相で、頭と尻が一致する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。sin 3 本の和を cos の色の表で引く。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ sin の和と色の表。dxc(vs_6_0 / ps_6_0)でコンパイルを確認した(警告もエラー扱い)。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Sphere を置き、Primitive Type を Polygon Mesh にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "スペアパラメータ phase・scale を出し、phase にキーを打つ",
      ],
      notes: "点の位置から sin の和を作り Cd に入れる。hython(Houdini 22.0)で組んで cook し、build.py の確認を通した。",
      verified: true,
    },
  },
};
export default notes;
