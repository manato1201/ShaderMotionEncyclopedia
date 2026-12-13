/* クリッピング平面で断面を見せて現れる — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/clip-plane-reveal.glsl|.hlsl・houdini/clip-plane-reveal/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "光る断面の位置が平面と一緒に進み、まだ切られていない側は形がなく、接地影だけが進みに合わせて濃くなる。角度を変えると切り口の向きが変わり、結び目の内側の通り方が見える。",
  caution: "切り口は本当の断面ではなく裏面なので、凹んだ形では断面が二重に見えることがある。影の描画に同じ切り方を入れないと、消えた側に影だけが残る。",
  tips: ["断面の色は縁の色の弱い版にすると、切り口と表面の境目が読み取りやすい", "平面の目印の板は薄く透かし、進み具合が 0 と 1 のときは隠す", "角度は 20〜35° が、正面と側面の両方が見えて分かりやすい"],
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
        "「スペアパラメータを作る」ボタンで progress・angle・edge_width を出し、progress にキーを打つ",
        "Cd の縁は 1 を超える色なので、レンダーで発光(エミッション)に回すと光る",
      ],
      notes: "Houdini 版は断面の裏面塗りは再現せず、球の面を平面の順で消す近似で、field は 0.02〜0.98 に寄せてある。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
