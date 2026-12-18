/* 待機モーション(呼吸と微揺れ) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/quiet-stance-postural-sway.glsl|.hlsl・houdini/quiet-stance-postural-sway/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "左右の半透明のゴーストが1秒前と1秒後の姿勢で、主役と並ぶと胸のふくらみ・重心の移動・頭の向きの幅が静止画でも読める。off ではゴーストが消えて像のように静止する。",
  caution: "揺れの大きさは年齢や体調、足の置き方で変わる。揺れ自体が直ちに異常を意味しない。",
  tips: ["揺れを消さず小さく保つ", "軌跡で安定を評価する"],
  methods: {
    three: {
      lang: "ts",
      notes: "呼吸周期と2つの揺れ周期を重ね、胸・頭・腕へ小さく配る。読み取れるよう、表示では揺れの振幅を3.2倍に誇張する(±1.8cmは誇張前の値)。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "呼吸(胸の膨らみ)+重心の微揺れ(低周波の重ね)+視線のさまよいを足す待機モーションの芯。表示は読み取りのため誇張する。uvを入力に芯の計算を行い、色と変位へ反映する。uOn=0が比較のoff。",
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
