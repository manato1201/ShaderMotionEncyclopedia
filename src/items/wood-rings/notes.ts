/* 木目 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/wood-rings.glsl|.hlsl・houdini/wood-rings/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "切り口では中心から同心円の年輪が広がり、間隔が場所ごとに少しずつ違う。側面では同じ縞が縦の筋になって伸びる。比較の off では一様な茶色の円柱になる。",
  caution: "縞の細かさは物体の座標で決まるので、円柱を拡大縮小すると年輪の間隔も一緒に変わる。実寸に合わせたいときは、半径に対する本数で決める書き方に変える。",
  tips: [
    "距離へ足す揺れは小さくする。大きくすると年輪がちぎれて、別の模様に見える",
    "sin の波形をそのまま使わず、細い暗い線と広い明るい帯に分けると晩材らしくなる",
    "切り口と側面を法線で分けなくても、中心軸からの距離という同じ式で見え方が変わるのが木目の面白さ",
    "中心を少しずらすと、年輪の中心が切り口の真ん中にない自然な見た目になる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "ShaderMaterial に GLSL タブのソースをそのまま渡す。uTime で縞の位相がゆっくり進む。光と霧の uniform はデモの舞台と共有している。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。uTime で縞が動くので、時間を進めると絵が変わる。",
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
        "「スペアパラメータを作る」ボタンで ring_freq・warp・noise_scale を出す",
        "ring 属性が縞の値、Cd が木目の色になる",
      ],
      notes: "hython(Houdini 22.0)で組んで cook し、build.py の確認を通した。build.py は組んで cook し、ring と Cd の属性ができることを確かめる形にしてある。",
      verified: true,
    },
  },
};
export default notes;
