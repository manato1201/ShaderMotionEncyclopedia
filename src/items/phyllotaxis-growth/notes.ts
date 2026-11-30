/* 葉序のらせん(黄金角) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/phyllotaxis-growth.glsl|.hlsl・houdini/phyllotaxis-growth/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "新しい青緑の粒が中心に生まれ、古い粒は白く大きくなりながら外へ押し出される。育ちきった 5.6 秒あたりでは、右巻きと左巻きのらせんが何本も重なって見え、粒の間隔はどこもほぼ同じ。off の 45° では粒が 8 本の筋に集まり、筋の間に扇形の隙間が広がっていく。",
  caution: "角度は 137.5° ちょうどではなく黄金角(180°·(3 − √5))の値を使う。少しでも割り切れる角度に近づくと、外側で筋が現れる。半径を順位に比例させる(√ を付けない)と外側ほど粒がまばらになる。粒の数が多いときは、毎フレーム CPU で行列を書くより頂点シェーダーで並べるほうが軽い。",
  tips: [
    "位置は角度 i·φ と半径 c·√m の 2 つだけ。c で粒の間隔、φ で模様が決まる",
    "順位 m = N − i で半径を決めると、中心で生まれて外へ押し出される育ち方になる(i で決めると外側に足されていく)",
    "生まれた直後の 1 粒ぶんで大きさを 0 → 1 にすると、増える瞬間が飛ばない",
    "UI では、アイコンや点の群を円の中に並べる配置にそのまま使える(何個でも偏らない)",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "InstancedMesh の行列と色を毎フレーム決め直す。個数 N は小数のまま渡し、まだ生まれていない粒は大きさ 0 にしている。off は角度を 45° にしただけで、ほかは同じ。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "gl_InstanceID を粒の番号として、頂点シェーダーで位置と大きさを決める例。見やすさのために円盤を正面に立て、最初から 80 粒ある状態から育て、粒と間隔を少し大きくしている。デモでは使っていないので、検証は最小の舞台で 220 個をインスタンス描画し、時間を進めると絵が変わることを確かめている。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "SV_InstanceID を粒の番号にする。dxc で vs_6_0 / ps_6_0 としてコンパイルを確認。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Attribute Wrangle(Run Over: Detail)を入力なしで置き、このコードを貼る。loop・grow_time・max_count(整数)・spacing・angle・size をスペアパラメータで出す",
        "angle に 137.5077640(黄金角)を入れる。45 にすると筋に偏る",
        "Sphere(Primitive Type: Polygon Mesh)を Copy to Points の左、ラングルを右の入力につなぐ(pscale で大きさが変わる)",
      ],
      notes: "hython(Houdini 22.0・24fps)で組み、2.8 秒で 110 個・5.6 秒で 220 個になること、外周が 0.05·√220 になること、最も近い粒までの距離の変動係数が黄金角で 0.011・45° で 0.499 になることを確かめている(houdini/phyllotaxis-growth/build.py)。",
      verified: true,
    },
  },
};
export default notes;
