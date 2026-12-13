/* 燃える縁で消える — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/burn-edge.glsl|.hlsl・houdini/burn-edge/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "消える境目のすぐ外側だけが赤く光り、その少し内側は炭のように黒い。縁の明るさが細かく揺れるので、静止した発光ではなく燃えている感じが出る。比較の off では全体が一様に薄くなるだけになる。",
  caution: "discard を使う画素は深度の早期テストが効きにくく、画面を大きく占めると重くなる。影を落とす物に使うときは影の描画にも同じ捨て方を入れないと、消えた所に影だけが残る。",
  tips: [
    "光る縁の幅と炭の帯の幅は別々に持つ。縁だけだと燃える感じが弱く、炭だけだとただ汚れて見える",
    "しきい値は progress × (1 + 縁の幅 + 炭の幅) − (縁の幅 + 炭の幅) とする。progress = 0 で穴も炭も出ず、1 で消え切る",
    "縁の明るさに時間の sin とノイズを掛けると、場所ごとに違う速さで揺れて炎らしくなる",
    "ノイズは物体の座標で取る。ワールド座標で取ると、物体が動いたときに燃え方が滑る",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "ShaderMaterial に GLSL タブのソースをそのまま渡す。uProgress と uTime を時間で動かすだけでループする。光と霧の uniform はデモの舞台と共有している。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。時間 uTime で縁の明るさが揺れるので、時間を進めると絵が変わる。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版の芯の計算を HLSL で書いた(霧は省略)。dxc(vs_6_0 / ps_6_0)でコンパイルを確認した(警告もエラー扱い)。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Sphere を置き、Primitive Type を Polygon Mesh にする(Rows 48・Columns 64)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで progress・edge_width・char_width・noise_scale を出す",
        "burn 属性が 1 の点を消すと、残った点の Cd に炭と発光の色が付く",
      ],
      notes: "hython(Houdini 22.0)で組んで cook し、build.py の確認を通した。build.py は組んで cook し、burn と Cd の属性ができることを確かめる形にしてある。",
      verified: true,
    },
  },
};
export default notes;
