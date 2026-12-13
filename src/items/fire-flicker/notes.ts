/* 炎のゆらぎ — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/fire-flicker.glsl|.hlsl・houdini/fire-flicker/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "根元は白く明るく、先端ほど橙から赤へ変わって細くなる。輪郭はノイズで削られ、上へ流れるにつれて形が崩れては作り直される。",
  caution: "板なので、真横から見ると薄さが分かる。十字に 2 枚置くか、カメラへ向ける(ビルボード)ことでごまかす。明るさを 1 より大きくするとブルームで光る。",
  tips: [
    "ノイズは上へ流す。高さ方向の座標から時間を引く",
    "横揺れは先端ほど大きくすると、根元が安定して見える",
    "色は高さで段階的に変え、根元をいちばん明るくする",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "縦の板を十字に 2 枚置き、同じ GLSL を貼る。uTime に秒を渡す。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。off は時間 0 の形で止める。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "輪郭と色の計算は GLSL と同じで、霧の混合は省いた板のピクセルシェーダー。dxc(vs_6_0 / ps_6_0)でコンパイルを確認した(警告もエラー扱い)。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Sphere を置き、Primitive Type を Polygon Mesh にする(Rows 48・Columns 64)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで rise・time を出し、time を進めると模様が昇る",
      ],
      notes: "hython(Houdini 22.0)で組んで cook し、build.py の確認を通した。build.py は cook して Cd 属性と値の範囲を確かめる形にしてある。",
      verified: true,
    },
  },
};
export default notes;
