/* 下位蜃気楼と屈折率勾配 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/inferior-mirage-gradient.glsl|.hlsl・houdini/inferior-mirage-gradient/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "帯が揺らめいて境界がぼけるのを見る。近づくと消える性質を確認する。",
  caution: "実像ではなく屈折による虚像である。温度勾配が弱いと現れない。",
  tips: ["境界を揺らめかせる", "近づくと消す"],
  methods: {
    three: {
      lang: "ts",
      notes: "路面の先に空色の鏡像面を置き、かすめ角で不透明度を上げる下位蜃気楼の最小実装。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "地表近くの屈折率勾配で光線が上へ曲がり、空が路面に映る下位蜃気楼の芯。地平線より下で空色を鏡像サンプルし、かすめ角で強める。uvを入力に芯の計算を行い、色と変位へ反映する。uOn=0が比較のoff。",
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
