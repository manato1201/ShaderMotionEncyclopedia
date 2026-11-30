/* ねじれの変形 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/twist-deform.glsl|.hlsl・houdini/twist-deform/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "面の中央の紫の縦線が、on ではらせんになり、根元は動かず頂上ほど大きく回る。横の溝は水平のまま、溝ごとに少しずつ回っている。off は同じくらい回るが、塔は一本の棒のまま向きを変えるだけ。3 本は少しずつ遅れてねじれる。",
  caution: "頂点の数で決まる変形なので、高さ方向に細かく分けた形が要る(分けていない箱は、上下のふたが回るだけで側面が平らにつながる)。影や選択の輪郭のように別の描き方で描く物には同じ変形が入らず、まっすぐのまま残る(このデモは接地の影の丸で代え、塔は選択しない)。",
  tips: [
    "角度は k·y(k = 頂上の角度 ÷ 高さ)。k を時間で動かすだけで、ねじる → 戻す を繰り返せる",
    "法線は回すだけでは足りない。回す前に n.y から k·(x·n.z − z·n.x) を引く。Houdini の確かめでは、135° のねじれで回すだけの法線は最大 9.3° ずれ、この式ではずれが出なかった",
    "模様は変形前の座標で決めると、形と一緒にねじれて動きが読みやすい",
    "根元を固定したいときは y を台の上からの高さにする。中ほどを固定するなら y から高さの半分を引く",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "ShaderMaterial に GLSL タブのソースをそのまま渡す。塔は断面を超楕円にした輪を 96 段積んだ形で、法線も式で作っている。塔ごとに素材を分け、uAmount の時刻をずらしている。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。uRigid = 1 で、ねじらずに全体を中ほどの角度で回す(比較の off)。",
      verified: true,
    },
    hlsl: { lang: "hlsl", notes: "dxc で vs_6_0 / ps_6_0 としてコンパイルを確認(警告もエラー扱い)。", verified: true },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を YZ Plane にする(Size 0.5 × 2.4・Rows 49・Columns 49・Center X 0.25・Y 1.2)。角柱の +X の面の代わり",
        "Normal SOP をつなぎ、Add Normals to を Points にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る。「スペアパラメータを作る」ボタンで twist(度)・height を出す",
        "確かめるときは、もう 1 つ Normal SOP(Points)をつなぎ、ねじった形から作り直した法線と比べる",
      ],
      notes: "hython(Houdini 22.0)で組んで cook し、twist 135° で頂上の面の中央が 135° 回ること、面の内側 1320 点で式の法線と作り直した法線の差が 0.01° 未満(回すだけの法線は最大 9.3°)であることを確かめている(houdini/twist-deform/build.py)。",
      verified: true,
    },
  },
};
export default notes;
