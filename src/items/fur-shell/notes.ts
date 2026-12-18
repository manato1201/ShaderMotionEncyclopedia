/* 毛皮 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/fur-shell.glsl|.hlsl・houdini/fur-shell/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "輪郭が毛先でぼやけ、体の側面では毛束が斜めに流れて見える。風で毛先だけが小さく揺れるので、硬い彫刻ではなく生き物の毛皮に読める。耳と尾の先は色が濃くなる。",
  caution:
    "殻の層数が少ないと斜めから見たときに段が見える。毛の断面の密度はUVの伸びに左右されるので、ワールド空間か三面投影で判定すると継ぎ目が減る。半透明の重なりは描画順に注意する。",
  tips: [
    "層ごとに毛の断面を細くすると、毛先へ向けて自然に透ける",
    "毛の流れ方向へUVをずらすと、寝た毛並みや渦が作れる",
    "根元を暗く毛先を明るくすると、毛の奥行きが出る",
    "風の揺れは層の深さに比例させると、根元は動かず毛先だけ揺れる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "GLSL タブのソースをそのまま ShaderMaterial に渡し、uTime・uOn(比較)・uAmount をデモから駆動する。光と霧の uniform は舞台と共有する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使うソース。`//== vertex ==` と `//== fragment ==` の見出しで 2 段に分けて渡す。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・amount・on を出し、time にキーを打つ",
        "Cd が色、effect が効果の強さ。on を 0 にすると比較の off の状態になる",
      ],
      notes: "グリッドの各点で毛束セル(220×150)を判定し、amount を殻の深さとして毛の断面だけを残す。Cd に毛色、effect に残った毛の有無を書き、@P を殻の分だけ持ち上げる。on を 0 にするとつるつるの体になる。",
      verified: true,
    },
  },
};
export default notes;
