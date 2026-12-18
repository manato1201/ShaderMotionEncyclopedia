/* 溶ける蝋 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/melting-wax.glsl|.hlsl・houdini/melting-wax/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "炎に近い上端が艶を持って窪み、垂れ筋が長さを変えながら側面を伝う。受け皿の蝋の池は溶解が進むほど広がり、炎の明かりが溶けた面で反射する。",
  caution:
    "垂れ筋を等間隔にすると人工的になるので、角度のハッシュで長さと太さをばらす。池は広がりっぱなしにせず、ループでは溶解を往復させて継ぎ目を消す。炎の光源位置は揺らぎと同期させる。",
  tips: [
    "溶解の前線は高さとノイズで決めると、溶け方が均一にならない",
    "垂れは角度方向の筋+先端の膨らみで描くと液体らしくなる",
    "溶けた面は粗さを下げて艶を出すと、固い部分と区別できる",
    "炎・光・池の大きさを同じ amount で駆動すると因果が読める",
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
      notes: "グリッドの各点に Cd(色)と effect(効果の強さ)を書き、必要な項目では @P も動かす。時間の係数は整数周期なので loop 秒で頭と尻が一致する。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
