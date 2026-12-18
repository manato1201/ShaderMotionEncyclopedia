/* SSAO(半球カーネル) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/ssao-hemisphere-kernel.glsl|.hlsl・houdini/ssao-hemisphere-kernel/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "器の中、胸像の首元、物の接地面ほど暗く沈む点を見る。視点が動いても陰が形に沿うことも確認する。",
  caution: "画面外や裏側の遮蔽は分からず、半径の選び方で光漏れや黒ずみが出る。",
  tips: ["サンプルは半球に偏らせて散らす", "深度の範囲チェックで漏れを減らす"],
  methods: {
    three: {
      lang: "ts",
      notes: "半球カーネル32サンプルと遮蔽率から明るさ比(最小0.22)を求める芯。デモ本体の陰はブロブによる近似。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuv上で深度場へ半球カーネル32サンプルを散らし、遮蔽の割合で窪みと接地面を暗くする。デモ本体は陰ブロブによる近似最小再現。uOn=0が比較のoffで、デモの場面そのものではない。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "スペアパラメータ time・loop・on を出し、time にキーを打つ",
        "Cd に色、value に効果の強さが書かれる",
      ],
      notes: "グリッドの各点で深度場へ半球カーネル32サンプルを散らし、遮蔽の割合で窪みと接地面を暗くする。デモ本体は陰ブロブによる近似Cdとvalueに書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
