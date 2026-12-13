/* 鏡面反射(Phong と Blinn-Phong) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/<id>.glsl|.hlsl・houdini/<id>/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  "lookFor": "結び目が回ると、光る点が表面を滑るように移動する。off では拡散の明暗だけで、つやのある感じが出ない。ラボで shininess を変えると、ハイライトの大きさだけが変わる。",
  "caution": "指数が小さいと面全体が白っぽくなり、大きいとハイライトが画素より小さくなってちらつく。粗さから指数へ写すときは、見た目の変化が均等になる写し方を選ぶ。",
  "tips": [
    "反射ベクトルを使う Phong より、ハーフベクトルの方が視線と光が直角に近い所でも破綻しにくい",
    "鏡面の色は光の色に寄せる。物体の色を掛けると金属らしく、掛けないと樹脂や陶器らしくなる",
    "影の側へ鏡面が漏れないよう、N·L が負の所では弱める"
  ],
  "methods": {
    "three": {
      "lang": "ts",
      "notes": "ShaderMaterial に GLSL タブのソースをそのまま渡す。uOn で鏡面の有無、uShininess でハイライトの大きさを変える。光と霧の uniform はデモの舞台と共有している。",
      "verified": true
    },
    "glsl": {
      "lang": "glsl",
      "notes": "デモが実際に使っているソース。実装するのは Blinn-Phong 側で、Phong は tips の比較として触れるだけ。拡散に鏡面の項を 1 つ足した形にしてある。",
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
        "「スペアパラメータを作る」ボタンで on・shininess を出し、指数で spec の分布が変わることを見る"
      ],
      "notes": "視線の向きを固定した模式計算で spec 属性を作る。shininess を上げると光る点の数が減ることを build.py で確かめる作りにしてある。hython(Houdini 22.0)で組んで cook し、build.py の確認を通した。",
      "verified": true
    }
  }
};
export default notes;
