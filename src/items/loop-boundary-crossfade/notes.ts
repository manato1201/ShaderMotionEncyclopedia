/* ループの継ぎ目を溶かすクロスフェード — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/loop-boundary-crossfade.glsl|.hlsl・houdini/loop-boundary-crossfade/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "ステージ上で踊る人物のループの境目(腕が上がり切った直後)を見る。onでは終わりの姿勢(右)が薄れながら始まりの姿勢(左)が半透明で現れ、二重像になる。offでは一瞬で腕の位置が戻る。",
  caution: "重ね区間では二重像や明るさの変化が出る。動きの速い素材ではごまかしが効きにくい。",
  tips: ["重ね区間はループの1〜2割が目安", "位置の跳びが大きい素材ほど重ねを長くする"],
  methods: {
    three: {
      lang: "ts",
      notes: "同じ人物を2体置き、境目の18%で尾の姿勢と頭の姿勢の不透明度を入れ替える。offでは1体だけを描いて姿勢の跳びを見せる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "ループ尾と頭の姿勢を重ね区間でアルファ混合し、跳びを二重像へ置き換えるクロスフェードの芯。uvを入力に芯の計算を行い、色と変位へ反映する。uOn=0が比較のoff。",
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
