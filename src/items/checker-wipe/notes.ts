/* 市松ワイプ(格子が斜めに埋まる) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/checker-wipe.glsl|.hlsl・houdini/checker-wipe/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "左下から右上への斜めの波面に沿って格子が現れ、奇数の格子は偶数より 0.2 遅れて出る。波面の格子だけ縁が光るので、進む向きが追える。",
  caution: "格子が細かすぎると遠目にただのフェードと変わらなくなる。格子の境界で画素が割れるので、格子の大きさは画面上の数ピクセル以上に保つ。",
  tips: ["偶奇のずれは 0.15〜0.25 が、市松らしさと斜めの流れの両方が出る", "格子の濃淡差は控えめにし、出現の縁の光を主役にする", "板の縁に合わせて格子数を決めると、半端な格子が残らない"],
  methods: {
    three: {
      lang: "ts",
      notes: "ShaderMaterial に GLSL タブのソースをそのまま渡す。uProgress を時間で動かすだけでループし、光と霧の uniform はデモの舞台と共有している。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。`//== vertex ==` と `//== fragment ==` の見出しで 2 段に分けて渡す。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL と同じ計算(霧は除く)。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Sphere を置き、Primitive Type を Polygon Mesh にする(Rows 48・Columns 64)",
        "Attribute Wrangle をつなぎ、Run Over を Primitives にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで progress・cols・edge_width を出し、progress にキーを打つ",
        "Cd の縁は 1 を超える色なので、レンダーで発光(エミッション)に回すと光る",
      ],
      notes: "面単位の出現順として同じ field を計算する。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
