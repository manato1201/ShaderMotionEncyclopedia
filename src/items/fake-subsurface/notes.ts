/* 疑似の透過光(薄い部分が光る) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/<id>.glsl|.hlsl・houdini/<id>/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  "lookFor": "背後の光へ向けて見ると、縁の側が暖色に光る。揺れて向きが変わると、光る場所も一緒に移る。off では背後の光が何も起こさず、ただ暗い面になる。",
  "caution": "厚みを測っていない近似なので、分厚い所でも条件がそろうと光ってしまう。厚みをテクスチャや頂点色で持たせて掛けると、光る場所を制御できる。",
  "tips": [
    "指数を大きくすると、光源を正面に見る角度でだけ光る。4 前後が扱いやすい",
    "透過の色は物体の色より赤みを強くすると、肌やろうの感じが出る",
    "法線で少しずらすと、光る範囲が縁へ広がり、薄さの感じが出る"
  ],
  "methods": {
    "three": {
      "lang": "ts",
      "notes": "ShaderMaterial に GLSL タブのソースをそのまま渡す。背後の光の向きは項目専用の uniform で、uOn で透過光の有無を切り替える。霧の uniform はデモの舞台と共有している。",
      "verified": true
    },
    "glsl": {
      "lang": "glsl",
      "notes": "デモが実際に使っているソース。拡散に透過の項を 1 つ足した形にしてある。",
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
        "「スペアパラメータを作る」ボタンで on を出し、trans 属性が縁側で大きくなることを見る"
      ],
      "notes": "視線の向きを固定した模式計算で trans 属性を作る。on=1 で透過が正の値になる点があることを build.py で確かめる作りにしてある。hython(Houdini 22.0)で組んで cook し、build.py の確認を通した。",
      "verified": true
    }
  }
};
export default notes;
