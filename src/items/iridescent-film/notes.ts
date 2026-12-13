/* 薄膜の虹色 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/iridescent-film.glsl|.hlsl・houdini/iridescent-film/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "正面を向いた所と縁で色が違い、球が回ると色の帯が表面を流れる。単色のときは陰影だけが変わり、色相は動かない。",
  caution: "膜の厚さが場所で変わらないと、色の帯が規則正しすぎて人工的に見える。このデモでは厚さに 0.35 のノイズを足しているが、強すぎると汚れた色になる。",
  tips: [
    "色相は (1 − N·V) に厚さの係数を掛けて回す。係数が大きいほど色の帯が細かくなる",
    "膜色の混ぜと反射はフレネルで縁ほど強くする。正面では弱めると下地の色が残って膜らしくなる",
    "色の表は cos の位相をずらした 3 成分で作ると、滑らかな虹色になる",
  ],
  methods: {
    three: { lang: "ts", notes: "ShaderMaterial に GLSL タブのソースをそのまま渡し、uTime と uOn を時間と比較で動かす。光と霧の uniform はデモの舞台と共有している。", verified: true },
    glsl: { lang: "glsl", notes: "デモが実際に使っているソース。on のとき色相は視線の角度と時間で回り、時間を進めると絵が変わる。", verified: true },
    hlsl: { lang: "hlsl", notes: "霧の計算を除き、GLSL と同じ計算を定数バッファで書いた。dxc(vs_6_0 / ps_6_0)でコンパイルを確認した(警告もエラー扱い)。", verified: true },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Sphere を置き、Primitive Type を Polygon Mesh にする(Rows 48・Columns 64)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで thickness を出す",
        "Cd が角度で変わる色になる。カメラ方向は固定の近似なので、実物では視線ベクトルに置き換える",
      ],
      notes: "hython(Houdini 22.0)で組んで cook し、build.py の確認を通した。build.py は cook して Cd と film_hue 属性を確かめる形にしてある。",
      verified: true,
    },
  },
};
export default notes;
