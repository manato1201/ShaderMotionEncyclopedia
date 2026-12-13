/* 両開きの扉が開いて現れる — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/door-open-reveal.glsl|.hlsl・houdini/door-open-reveal/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "継ぎ目の光の線が割れ、扉が奥へ回りながら主役が現れる。溝の模様があるので、扉の回転角が面の濃淡でも読める。",
  caution: "蝶番の軸は扉の端に置く。原点が扉の中心のまま回すと、扉が壁にめり込む。開いた扉が画面の端を占めるので、画角に余裕を持たせる。",
  tips: ["継ぎ目の光は閉じたときだけ強くし、開くと消すと密閉が伝わる", "扉の裏面は暗くすると、開いたときの厚みと奥行きが出る", "主役の明るさを扉より上げると、開いた瞬間に視線が移る"],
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
        "「スペアパラメータを作る」ボタンで progress・groove_depth・edge_width を出し、progress にキーを打つ",
        "Cd の縁は 1 を超える色なので、レンダーで発光(エミッション)に回すと光る",
      ],
      notes: "Houdini 版は扉の回転は再現せず、球の面を中央からの順で消す近似で、field は 0.02〜0.98 に寄せてある。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
