/* 質点とばねの布(波が伝わる) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/mass-spring-cloth.glsl|.hlsl・houdini/mass-spring-cloth/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "下の列ほど遅れて、大きく振れる。波の山が上から下へ降りていくのが見える。比較を切ると全体が同じ位相で揺れ（振幅は下の行ほど大きいまま）、波の伝わりが消える。上端の列は固定されて動かない。",
  caution: "本物の質点ばねは伸び縮みと衝突を含む数値積分で、ここは伝播の見た目だけを波の式で写したもの。振幅を大きくすると質点同士の距離が伸びてゴムのように見える。格子を粗くすると波が階段状になる。",
  tips: [
    "位相の遅れを行ごとに足すと、波が伝わる向きと速さが決まる",
    "振幅は固定端から離れるほど大きくすると、布の柔らかさが出る",
    "質点と線の両方を描くと、格子の伸び縮みまで読める",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "格子の各質点の位置を、行で遅れる波の式で返す。比較の off は位相の遅れと横方向の波を 0 にして、位相をそろえて揺らす。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "格子の質点 63 個をインスタンス描画し、gl_InstanceID から列と行を求める例。デモでは使っていないので、検証は最小の舞台で描き、時間を進めると絵が変わることを確かめている。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を SV_InstanceID で行う。 verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Line SOP で 63 点を並べる(9×7 格子の種)",
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、loop・count・spacing・amp・lag をスペアパラメータで出す",
        "Sphere を Copy to Points の左、ラングルを右の入力につなぐ",
      ],
      notes: "Line SOP の 63 点を格子の質点に割り当てる。build.py は t=0 と t=LOOP で姿が一致し、LOOP/4 で動いていることを確かめる。 verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
