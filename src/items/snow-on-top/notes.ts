/* 上向きの面に積もる雪 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/snow-on-top.glsl|.hlsl・houdini/snow-on-top/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "天面と緩い斜面だけが白く、側面は岩の色のまま。境目は形に沿って回り、降る雪の粒も見える。",
  caution: "法線だけで決めると、庇の下や窪みにも雪が付く。気になる場合は高さや遮蔽を掛け合わせる。",
  tips: [
    "しきい値は N.y の 0.5 前後から試す。上げるほど平らな所だけに残る",
    "境目にノイズを少し足すと、定規で引いたような線にならない",
    "雪の色は純白にせず、影の側は青みを残すと冷たさが出る",
  ],
  methods: {
    three: { lang: "ts", notes: "ShaderMaterial に GLSL タブのソースをそのまま渡し、uTime と uOn を動かす。降る雪はデモ側で点として足している。", verified: true },
    glsl: { lang: "glsl", notes: "デモが実際に使っているソース。on のとき雪面のきらめきが時間で切り替わり、時間を進めると絵が変わる。", verified: true },
    hlsl: { lang: "hlsl", notes: "霧の計算を除き、GLSL と同じ計算を定数バッファで書いた。dxc(vs_6_0 / ps_6_0)でコンパイルを確認した(警告もエラー扱い)。", verified: true },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Sphere を置き、Primitive Type を Polygon Mesh にする(Rows 48・Columns 64)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで threshold・width を出す",
        "snow 属性をマスクにして、雪の色と岩の色を混ぜる",
      ],
      notes: "hython(Houdini 22.0)で組んで cook し、build.py の確認を通した。build.py は cook して snow と Cd 属性を確かめる形にしてある。",
      verified: true,
    },
  },
};
export default notes;
