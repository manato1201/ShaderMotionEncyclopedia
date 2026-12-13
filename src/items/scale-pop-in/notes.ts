/* 弾んで大きくなる出現(行き過ぎつき) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/scale-pop-in.glsl|.hlsl・houdini/scale-pop-in/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "中心の多面体が定寸より少し大きく膨らんでから戻り、周りの球が遅れて同じ弾み方をする。行き過ぎを 0 にすると、ただ大きくなるだけの出現になる。",
  caution: "倍率の中心は物体の原点なので、原点が端にある形では横へ飛びながら大きくなる。原点を形の中心に置くか、中心の位置を uniform で渡す。",
  tips: ["行き過ぎは 1.2〜2.0 が、弾みと品の釣り合いがよい", "遅延は主役を先に、脇役を後にするだけで視線の順番が作れる", "影の濃さも倍率に合わせると、浮いた感じが減る"],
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
        "「スペアパラメータを作る」ボタンで progress・delay_spread・edge_width を出し、progress にキーを打つ",
        "Cd の縁は 1 を超える色なので、レンダーで発光(エミッション)に回すと光る",
      ],
      notes: "Houdini 版は拡縮と行き過ぎは再現せず、球の面をノイズの順で消す近似で、field は 0.02〜0.98 に寄せてある。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
