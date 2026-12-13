/* 粒子が集まって形になる — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/particle-assemble.glsl|.hlsl・houdini/particle-assemble/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "散らばった粒が渦を巻きながら球の表面へ吸い付いていく。遅れて来る粒ほど紫の色が長く残り、最後の粒が着くまで形の輪郭が締まっていく。",
  caution: "粒は点として描かれるので、近づくと形の面ではなく点の集まりに見える。粒の大きさは距離で割り、遠くでも消えない下限を付ける。",
  tips: ["遅延は粒ごとのハッシュで決めると、毎回同じ集まり方で再現できる", "散らばりの向きに回転を混ぜると、直線的に集まるより流れが出る", "芯に小さな実体を置くと、粒が集まる前から主役の位置が分かる"],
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
      notes: "頂点の集まり方は GLSL と同じだが、点の丸い形と色は再現せず通常の面の陰影で描く(霧は除く)。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Sphere を置き、Primitive Type を Polygon Mesh にする(Rows 48・Columns 64)",
        "Attribute Wrangle をつなぎ、Run Over を Primitives にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで progress・scatter・edge_width を出し、progress にキーを打つ",
        "Cd の縁は 1 を超える色なので、レンダーで発光(エミッション)に回すと光る",
      ],
      notes: "Houdini 版は粒の移動は再現せず、球の面をノイズの順で消す近似で、field は 0.02〜0.98 に寄せてある。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
