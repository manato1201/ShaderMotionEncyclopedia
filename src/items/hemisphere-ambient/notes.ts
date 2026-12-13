/* 半球の環境光 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/<id>.glsl|.hlsl・houdini/<id>/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  "lookFor": "マネキンの肩や頭の上側は空の青みを帯び、顎の下や腕の下側は地面の茶色を帯びる。off では上下で色が変わらず、環境光が平らに乗るだけになる。",
  "caution": "法線の上下だけで決めるので、壁や天井の近くでも同じ色になる。室内や、色の付いた物に囲まれた場面では、向きの合わない色が乗って不自然になる。",
  "tips": [
    "空と地面の色は、実際の背景の色から拾うと場面になじむ。強くしすぎると拡散の明暗が埋もれる(このデモは環境光が主役で、拡散を 0.6 倍に弱めている)",
    "混ぜ方は N.y×0.5+0.5 が基本。2 乗すると色の境目が上へ寄り、空色の範囲が狭くなる",
    "影の中でも環境光は残る。影の色を決めるのは、ほぼこの項である"
  ],
  "methods": {
    "three": {
      "lang": "ts",
      "notes": "ShaderMaterial に GLSL タブのソースをそのまま渡す。空と地面の色は項目専用の uniform で、uOn で一様な環境光と切り替える。キー光と霧の uniform は舞台と共有し、舞台の環境光 uniform(uSkyColor / uGroundColor)は使わない。",
      "verified": true
    },
    "glsl": {
      "lang": "glsl",
      "notes": "デモが実際に使っているソース。環境光の項だけを差し替えた形にしてある。",
      "verified": true
    },
    "hlsl": {
      "lang": "hlsl",
      "notes": "GLSL と同じ計算を定数バッファで書いた(霧は省略)。dxc(vs_6_0 / ps_6_0)でコンパイルを確認した(警告もエラー扱い)。",
      "verified": true
    },
    "houdini": {
      "lang": "vex",
      "steps": [
        "Geometry の中に Sphere を置き、Primitive Type を Polygon Mesh にする(Rows 48・Columns 64)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで on を出し、上の点と下の点の Cd の色の違いを見る"
      ],
      "notes": "法線の Y 成分で空色と地面色を混ぜて Cd に入れる。on=1 で上向きの点が青く、下向きの点が茶色くなることを build.py で確かめる作りにしてある。hython(Houdini 22.0)で組んで cook し、build.py の確認を通した。",
      "verified": true
    }
  }
};
export default notes;
