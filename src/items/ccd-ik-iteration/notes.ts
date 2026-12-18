/* CCD法(末端から順に回す) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/ccd-ik-iteration.glsl|.hlsl・houdini/ccd-ik-iteration/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "反復ごとに先端と目標の距離が縮む条件を思い浮かべて見る。根元側の関節が大きく暴れていないかも確認する。",
  caution: "初期姿勢によっては局所解に陥り、届くはずの目標に届かない。反復回数と精度はトレードオフになる。",
  tips: ["反復回数に上限を設ける", "関節制限と組み合わせて暴れを抑える"],
  methods: {
    three: {
      lang: "ts",
      notes: "4関節アームを末端側から順に回すCCD反復(on 14回/off 1回)で目標へ届かせる最小実装。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "末端側の関節から順に、先端が目標を向くよう角度差(atan2の外積・内積)を足すCCD反復の芯。uv.xが反復回数(1..14)の掃引で、右ほど先端が目標へ届く。uvを入力に芯の計算を行い、色と変位へ反映する。uOn=0が比較のoff。",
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
