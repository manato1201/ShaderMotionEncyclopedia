/* 位相の剰余によるシームレスループ — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/phase-wrap-seamless-loop.glsl|.hlsl・houdini/phase-wrap-seamless-loop/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "旗つきゴンドラを追い、ループの頭で位置が跳ばない点を見る。",
  caution: "係数が整数周期でないと継ぎ目が残る。乱数を使う場合は周期化が必要になる。",
  tips: ["係数を整数周期にそろえる", "乱数は周期化して使う"],
  methods: {
    three: {
      lang: "ts",
      notes: "観覧車の回転係数を整数周期(on 2回転/off 2.35回転)にして継ぎ目の有無を比べる最小実装。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "位相を周期の剰余で表し係数を整数周期にそろえると頭と尾が一致するシームレスループの芯。offは2.35回転で頭で跳ぶ。uvを入力に芯の計算を行い、色と変位へ反映する。uOn=0が比較のoff。",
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
