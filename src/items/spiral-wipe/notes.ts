/* 渦巻きワイプ(半径と角度の混合) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/spiral-wipe.glsl|.hlsl・houdini/spiral-wipe/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "青緑の円盤の上を、琥珀色に光る境界が渦の腕になって回りながら外へ進み、中心から外周へ開いていく。巻きを増やすと腕が細かくねじれ、減らすとねじれの弱い扇形の開きに近づく。",
  caution: "中心付近では角度の変化が速く、境界が細かく割れて見える。半径の重みを大きくして中心から先に開けると、割れが目立たない。",
  tips: ["半径と角度の配分は 6:4 前後が、渦と広がりの両方が読める", "円盤の表面に同心円の濃淡を入れると、半径方向の進みが追える", "外周の枠を静止させると、渦の回転が相対的に際立つ"],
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
        "「スペアパラメータを作る」ボタンで progress・turns・edge_width を出し、progress にキーを打つ",
        "Cd の縁は 1 を超える色なので、レンダーで発光(エミッション)に回すと光る",
      ],
      notes: "面単位の出現順として同じ field を計算する。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
