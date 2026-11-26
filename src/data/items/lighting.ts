/* 光の当たり方 */
import glsl from "../../../shaders/fresnel-rim.glsl?raw";
import hlsl from "../../../shaders/fresnel-rim.hlsl?raw";
import vex from "../../../houdini/fresnel-rim/snippet.vex?raw";
import three from "../../methods/fresnel-rim/three.ts?raw";
import type { Item } from "../types";

const items: Item[] = [
  {
    id: "fresnel-rim",
    cat: "lighting",
    kind: "shader",
    order: 1,
    title: "フレネルのリム光(輪郭を光らせる)",
    aka: ["Rim Light", "Fresnel Rim", "縁取りの光"],
    summary:
      "視線に対して面が横を向く所ほど強くなる値 (1 − N·V)^p を作り、縁の色として足す。逆光を置かなくても、暗い背景から形の輪郭だけを細い光で切り出せる。",
    loop: 8,
    uses: ["game", "product", "ui"],
    impressions: ["calm", "immersive"],
    compare: { off: "リムなし", on: "フレネルのリムを足す" },
    values: ["rim = (1 − N·V)^3 × 1.6", "影の側に寄せる 0.6", "回転台 8s / 1 周", "base #3a3f47 · rim #3fd8c7"],
    lookFor:
      "回転しても縁の光は常にカメラから見た輪郭に張り付き、形の向きによって太さが変わる。マネキンの腕と胴の境目のように面が奥へ回り込む所で光が強くなり、正面を向いた面はほとんど光らない。",
    caution:
      "N·V は法線しか見ないので、平らな面の多い形(箱など)では縁が面ごと一斉に光ったり消えたりする。法線が粗いメッシュでは縁がギザギザになる。明るい背景の上では効果がほとんど見えない。",
    tips: [
      "指数 p は 2〜5 が使いやすい。大きいほど縁が細く鋭くなる",
      "光の当たる側まで光らせると平板になる。影の側に寄せると、光と縁が左右で分かれて立体感が出る",
      "縁の色は背景より少し明るく、彩度は控えめにすると素材の色を邪魔しない",
      "1 つの素材を複数のメッシュで共有すれば、uniform を変えるだけで全体の縁が揃って変わる",
    ],
    methods: {
      three: {
        code: three,
        lang: "ts",
        notes: "ShaderMaterial に GLSL タブのソースをそのまま渡す。マネキンは小さなメッシュの集まりなので、全部に同じ素材を当てている。",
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
        notes: "dxc で vs_6_0 / ps_6_0 としてコンパイルを確認(警告もエラー扱い)。",
        verified: true,
      },
      houdini: {
        code: vex,
        lang: "vex",
        steps: [
          "Geometry の中に Sphere(Polygon Mesh)を置き、Normal SOP で点の法線を作る(Add Normals to: Points)",
          "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
          "「スペアパラメータを作る」ボタンで cam_pos・light_dir・power・strength・shadow_bias を出す",
          "cam_pos はカメラの位置に合わせる(カメラを動かすなら、その位置を参照する式にする)",
        ],
        notes:
          "hython(Houdini 22.0)で組んで cook し、正面の点の rim が 0、輪郭の点が strength に近いこと、power を 3 → 8 にすると rim > 0.5 の点が減ることを確かめている(houdini/fresnel-rim/build.py)。点ごとの計算なので、カメラから見えない裏側の点は rim が最大になる。",
        verified: true,
      },
    },
    related: ["dissolve"],
  },
];
export default items;
