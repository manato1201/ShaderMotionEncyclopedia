/* 出現と消失 */
import glsl from "../../../shaders/dissolve.glsl?raw";
import hlsl from "../../../shaders/dissolve.hlsl?raw";
import vex from "../../../houdini/dissolve/snippet.vex?raw";
import three from "../../methods/dissolve/three.ts?raw";
import type { Item } from "../types";

const items: Item[] = [
  {
    id: "dissolve",
    cat: "reveal",
    kind: "shader",
    order: 1,
    title: "ディゾルブ(ノイズで溶けて消える)",
    aka: ["Dissolve", "燃えて消える", "ノイズ消去"],
    summary:
      "物体の表面にノイズの値を割り当て、しきい値より小さい所から画素を捨てていく。捨てる境目のすぐ外側だけを光らせると、縁が燃えながら形がほどけていくように見える。",
    loop: 6,
    uses: ["game", "film", "product"],
    impressions: ["dreamy", "tense"],
    compare: { off: "透明度で一様に消す", on: "ノイズで溶かす" },
    values: ["progress 0 → 1 → 0 / 6s", "溶ける 2.0s · 戻る 1.8s", "edge 0.08", "fBm 4 オクターブ · scale 2.4", "ease smoothstep"],
    lookFor:
      "穴が一斉に開くのではなく、ノイズの低い所から順に広がっていく。光る縁はいつも「消える側」との境目にだけあり、縁の幅は進み具合が変わっても同じに保たれる。穴の奥に裏面(内側)が暗く見えるので、殻であることが分かる。",
    caution:
      "discard を使う画素は深度の早期テストが効きにくく、画面を大きく占めると重くなる。影を落とす物に使うときは影の描画にも同じ捨て方を入れないと、消えた所に影だけが残る(このデモは接地の影を進み具合で薄くしている)。",
    tips: [
      "しきい値は progress × (1 + 縁の幅) まで進める。こうすると progress = 1 で縁まで消え切る",
      "ノイズは物体の座標で取る。ワールド座標で取ると、物体が動いたときに模様が滑る",
      "縁の色は 1 を超える明るさにしてブルームに拾わせると、光っている感じが出る",
      "両面を描き、裏面は暗くする。穴から内側が見えたときに板の薄さが目立たない",
    ],
    methods: {
      three: {
        code: three,
        lang: "ts",
        notes: "ShaderMaterial に GLSL タブのソースをそのまま渡す。uProgress を時間で動かすだけでループする。光と霧の uniform はデモの舞台と共有している。",
        verified: true,
      },
      glsl: {
        code: glsl,
        lang: "glsl",
        notes: "デモが実際に使っているソース。`//== vertex ==` と `//== fragment ==` の見出しで 2 段に分けて渡す。",
        verified: true,
      },
      hlsl: {
        code: hlsl,
        lang: "hlsl",
        notes:
          "dxc で vs_6_0 / ps_6_0 としてコンパイルを確認(警告もエラー扱い)。dxc 10.0.22621 は日本語コメント入りの UTF-8 を BOM なしでは読めないので、検証では BOM を付けた写しをコンパイルしている。",
        verified: true,
      },
      houdini: {
        code: vex,
        lang: "vex",
        steps: [
          "Geometry の中に Sphere を置き、Primitive Type を Polygon Mesh にする(Rows 48・Columns 64)",
          "Attribute Wrangle をつなぎ、Run Over を Primitives にして、このコードを貼る",
          "「スペアパラメータを作る」ボタンで progress・edge_width・noise_scale を出し、progress にキーを打つ",
          "Cd の縁は 1 を超える色なので、レンダーで発光(エミッション)に回すと光る",
        ],
        notes:
          "hython(Houdini 22.0)で組んで cook し、progress 0 / 0.5 / 1 で面が 全部 / 一部 / 0 になることと、dissolve・edge・Cd の属性ができることを確かめている(houdini/dissolve/build.py)。",
        verified: true,
      },
    },
    related: ["fresnel-rim"],
  },
];
export default items;
