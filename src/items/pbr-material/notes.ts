/* PBRマテリアル — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/pbr-material.glsl|.hlsl・houdini/pbr-material/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "磨いた金は鋭く光り、粗い金属は粗さが 0.08〜0.88 と変わるにつれてハイライトが広がってぼやける。陶器は白く柔らかく光り、ゴムはほとんど反射しない。",
  caution:
    "金属は拡散反射を持たず、色は反射に乗る。粗さ 0 に近づけるとハイライトが点になり、環境マップなしでは黒く見える。色は線形空間で計算し、表示で sRGB に戻す。",
  tips: [
    "粗さはハイライトの広がり、金属度は反射の色と強さを決める",
    "F0 は非金属で約 0.04、金属では材質の色そのものを使う",
    "環境マップがあると粗い金属の質感が一気に読める",
    "同じ形状・同じ光で並べると材質の違いだけを比較できる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "GLSL タブのソースをそのまま ShaderMaterial に渡し、uTime・uOn(比較)・uAmount をデモから駆動する。光と霧の uniform は舞台と共有する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使うソース。`//== vertex ==` と `//== fragment ==` の見出しで 2 段に分けて渡す。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・amount・on を出し、time にキーを打つ",
        "Cd が色、effect が効果の強さ。on を 0 にすると比較の off の状態になる",
      ],
      notes: "グリッドを球面の法線とみなし、GGX 分布とフレネルで粗さ 0.35・金属度 1 の反射を計算して Cd に書く。effect は分布項×ndl。on を 0 にすると粗さ 0.95・金属度 0 の拡散反射だけになる。",
      verified: true,
    },
  },
};
export default notes;
