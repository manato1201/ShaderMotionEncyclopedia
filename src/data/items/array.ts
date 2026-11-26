/* 並び・群 */
import glsl from "../../../shaders/pendulum-wave.glsl?raw";
import hlsl from "../../../shaders/pendulum-wave.hlsl?raw";
import vex from "../../../houdini/pendulum-wave/snippet.vex?raw";
import three from "../../methods/pendulum-wave/three.ts?raw";
import type { Item } from "../types";

const items: Item[] = [
  {
    id: "pendulum-wave",
    cat: "array",
    kind: "motion",
    order: 1,
    title: "振り子の波(周期を少しずつずらす)",
    aka: ["Pendulum Wave", "周期のずれで生まれる模様"],
    summary:
      "同じ形の振り子を並べ、1 本ごとに周期をわずかに変える。最初はそろって振れ、時間とともに波・二列・ばらばらと模様が移り変わり、決めた秒数でまた全部がそろう。並べた物に時間差を付ける基本の考え方。",
    loop: 12,
    uses: ["ui", "film", "diagram"],
    impressions: ["calm", "explanatory"],
    compare: { off: "長さをそろえる", on: "周期を少しずつずらす" },
    values: ["12 本 · 12s でそろう", "f = (14 + i) / 12s", "L = 1.6 · (14 / (14 + i))²", "振れ幅 22°"],
    lookFor:
      "最初の 1 秒は一枚の板のようにそろって振れ、すぐに先頭から順に遅れて蛇のような波になる。半分の 6 秒あたりでは 1 本おきに左右へ分かれ、12 秒の終わりに向かって再び波を逆にたどってそろう。床の影の列が、そのまま波の形を描く。",
    caution:
      "周期の差を大きくしすぎると、すぐにばらばらになって模様として読めない。振れ幅を大きくすると実際の振り子とは周期がずれる(ここでは時間の式で動かしているので、見た目の「らしさ」だけの問題)。ループの秒数 T は全部が整数回振れるように決める。",
    tips: [
      "振動数を f_i = (K + i) / T にすれば、T 秒後に全部がちょうど整数回振れて元にそろう",
      "見た目の長さは L ∝ 1 / f² にすると、短い振り子ほど速く振れて自然に見える",
      "K を大きくするほど 1 本ごとの差が相対的に小さくなり、波がゆっくり育つ",
      "UI の並びに使うときは、角度の代わりに不透明度や位置の遅れに同じ式を当てる",
    ],
    methods: {
      three: {
        code: three,
        lang: "ts",
        notes: "角度は cos の式だけで決まるので、シーク・コマ送り・比較でも同じ姿になる。比較の off は spread = 0(全部 1 本目と同じ長さ・周期)。",
        verified: true,
      },
      glsl: {
        code: glsl,
        lang: "glsl",
        notes:
          "重りの球を InstancedMesh で 12 個描き、gl_InstanceID から何本目かを知って頂点シェーダーで位置を決める例。デモでは使っていないので、検証は最小の舞台でインスタンス描画し、時間を進めると絵が変わることを確かめている。",
        verified: true,
      },
      hlsl: {
        code: hlsl,
        lang: "hlsl",
        notes: "SV_InstanceID で何本目かを受け取る。dxc で vs_6_0 / ps_6_0 としてコンパイルを確認。",
        verified: true,
      },
      houdini: {
        code: vex,
        lang: "vex",
        steps: [
          "Line SOP で X 方向に 12 点を並べる(支点。間隔 0.3、高さ 2.3)",
          "Attribute Wrangle(Run Over: Points)にこのコードを貼り、loop・base_cycles・longest・amplitude をスペアパラメータで出す",
          "Sphere を Copy to Points の左、ラングルを右の入力につなぐ",
          "糸が要るなら、pivot と P の 2 点を結ぶ線をもう 1 つのラングルで足す",
        ],
        notes:
          "hython(Houdini 22.0・24fps)で組み、t = 0 と 12 秒で全部の角度が振れ幅の端にそろい、3 秒ではばらけること、長さが 1.6〜0.502 になること、球が 12 個コピーされることを確かめている(houdini/pendulum-wave/build.py)。",
        verified: true,
      },
    },
    related: ["dolly-zoom"],
  },
];
export default items;
