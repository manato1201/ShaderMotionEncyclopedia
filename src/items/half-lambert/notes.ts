/* ハーフランバート — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/<id>.glsl|.hlsl・houdini/<id>/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  "lookFor": "マネキンが回ると、光の当たる側から影の側への移り変わりが、境目で急に落ちずに滑らかにつながる。off では境目から先は環境光だけになり、形の読み取りが止まる。",
  "caution": "物理的には正しくない近似で、エネルギーが増える。全体が明るくなりすぎるので、光の強さや環境光を少し下げて釣り合わせる。落影の場所は変わらないが、明暗の境目は影の側へ広がる。",
  "tips": [
    "指数を大きくすると回り込みが弱まり、1 に近づけると影の側まで明るくなる。まず 2 から試す",
    "肌や布のような柔らかい物に効く。金属や硬い物では、回り込みが不自然に見えやすい",
    "境目で 0.25 になるのが目安。ここが明るすぎると、立体感が平らになる"
  ],
  "methods": {
    "three": {
      "lang": "ts",
      "notes": "ShaderMaterial に GLSL タブのソースをそのまま渡す。uOn で通常の拡散とハーフランバートを切り替える。光と霧の uniform はデモの舞台と共有している。",
      "verified": true
    },
    "glsl": {
      "lang": "glsl",
      "notes": "デモが実際に使っているソース。拡散の項だけを差し替えた最小の形にしてある。",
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
        "「スペアパラメータを作る」ボタンで on を出し、0 と 1 で Cd の明るさの分布を比べる"
      ],
      "notes": "法線と光の向きから拡散を計算し、Cd に入れる。on=1 で影の側の点も 0 より明るくなることを build.py で確かめる作りにしてある。hython(Houdini 22.0)で組んで cook し、build.py の確認を通した。",
      "verified": true
    }
  }
};
export default notes;
