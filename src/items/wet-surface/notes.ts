/* 濡れた表面 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/wet-surface.glsl|.hlsl・houdini/wet-surface/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では全体に色が濃くなり、ハイライトが小さく強く締まって、雨粒も降る。off の乾いた面は明るいが、光沢は広くぼやける。",
  caution: "暗くするだけでは汚れた面に見える。鏡面を鋭くすることと、濡れの境目をノイズでまだらにすることが要る。",
  tips: [
    "拡散は最も濡れた所で 0.55 倍程度まで落とす（まだらのため場所により 0.55〜0.75 倍）。落としすぎると黒い物体に見える",
    "鏡面の指数を上げ、強さも上げる。2 つを同時に変えると濡れらしくなる",
    "濡れ具合にノイズのまだらを付けると、乾きかけの境目が出る",
  ],
  methods: {
    three: { lang: "ts", notes: "ShaderMaterial に GLSL タブのソースをそのまま渡し、uTime と uOn を動かす。雨粒はデモ側で点として足している。", verified: true },
    glsl: { lang: "glsl", notes: "デモが実際に使っているソース。on のとき水滴のきらめきが時間で切り替わり、時間を進めると絵が変わる。", verified: true },
    hlsl: { lang: "hlsl", notes: "霧の計算を除き、GLSL と同じ計算を定数バッファで書いた。dxc(vs_6_0 / ps_6_0)でコンパイルを確認した(警告もエラー扱い)。", verified: true },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Sphere を置き、Primitive Type を Polygon Mesh にする(Rows 48・Columns 64)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで wetness・darken を出す",
        "Cd の暗さと roughness 属性をレンダーの素材へつなぐ",
      ],
      notes: "hython(Houdini 22.0)で組んで cook し、build.py の確認を通した。build.py は cook して wet・roughness・Cd 属性を確かめる形にしてある。",
      verified: true,
    },
  },
};
export default notes;
