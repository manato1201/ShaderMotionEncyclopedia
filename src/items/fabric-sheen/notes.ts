/* 布の光沢(逆フレネル) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/fabric-sheen.glsl|.hlsl・houdini/fabric-sheen/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "輪郭の近くが淡く光り、正面は深い色のまま。回ると光る縁が形について回る。",
  caution: "強すぎると白い縁取りに見えて、布でなく発光になる。光の向きと逆側の縁は、拡散の回り込みと掛け合わせて弱める（このデモでは逆側でも 0.35 倍は残る）。",
  tips: [
    "sheen は pow(1 − N·V, 2〜3) で作る。指数が小さいほど広く光る",
    "色は布の色より淡い同系色にする。白にすると粉を吹いたように見える",
    "拡散は半分回り込ませると、影の側が真っ黒に落ちず布らしくなる",
  ],
  methods: {
    three: { lang: "ts", notes: "ShaderMaterial に GLSL タブのソースをそのまま渡し、uTime と uOn を動かす。光と霧の uniform はデモの舞台と共有している。", verified: true },
    glsl: { lang: "glsl", notes: "デモが実際に使っているソース。on のとき毛羽のきらめきが時間で移り、時間を進めると絵が変わる。", verified: true },
    hlsl: { lang: "hlsl", notes: "霧の計算を除き、GLSL と同じ計算を定数バッファで書いた。dxc(vs_6_0 / ps_6_0)でコンパイルを確認した(警告もエラー扱い)。", verified: true },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Sphere を置き、Primitive Type を Polygon Mesh にする(Rows 48・Columns 64)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで sheen_power・sheen_amount を出す",
        "sheen 属性をレンダーの sheen 強さへつなぐ",
      ],
      notes: "hython(Houdini 22.0)で組んで cook し、build.py の確認を通した。build.py は cook して sheen と Cd 属性を確かめる形にしてある。",
      verified: true,
    },
  },
};
export default notes;
