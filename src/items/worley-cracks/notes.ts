/* ひび割れの模様 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/worley-cracks.glsl|.hlsl・houdini/worley-cracks/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "ひびの線はセルの境目にだけ走り、セルの中は色味が一様なままになる。線の光がゆっくり脈打つので、ひびの網の形が追いやすい。比較の off ではただの一様な球になる。",
  caution: "セルの大きさは物体の座標で決まるので、物体を拡大縮小するとひびの密度も一緒に変わる。大きさの違う物に同じ密度で使いたいときは、座標を実寸に直してから渡す。",
  tips: [
    "F2 − F1 は境目で 0 になる。しきい値を小さくするほど線は細くなる",
    "セルごとに色を少しずらすと、ひびの両側が別の欠片に見える",
    "種点は格子の各マスに 1 つ置き、隣り合う 27 マスを調べる書き方が一般的",
    "線の中心だけを光らせると、割れ目から光が漏れる表現になる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "ShaderMaterial に GLSL タブのソースをそのまま渡す。uTime で線の光が脈打つ。光と霧の uniform はデモの舞台と共有している。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。uTime で線の明るさが変わるので、時間を進めると絵が変わる。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版の芯の計算を HLSL で書いた(霧は省略)。dxc(vs_6_0 / ps_6_0)でコンパイルを確認した(警告もエラー扱い)。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Sphere を置き、Primitive Type を Polygon Mesh にする(Rows 48・Columns 64)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで cell_scale・crack_width を出す",
        "crack 属性の大きい点がひびの線になる。Cd にも色が付く",
      ],
      notes: "hython(Houdini 22.0)で組んで cook し、build.py の確認を通した。build.py は組んで cook し、crack と Cd の属性ができることを確かめる形にしてある。",
      verified: true,
    },
  },
};
export default notes;
