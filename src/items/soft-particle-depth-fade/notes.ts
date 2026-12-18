/* ソフトパーティクル(深度フェード) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/soft-particle-depth-fade.glsl|.hlsl・houdini/soft-particle-depth-fade/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "温泉の湯気が水面と岩に触れる所でふわりと薄れ、交差の線が見えない。off では湯気の板が岩と水面に硬い直線で切れ、板であることがばれる。",
  caution:
    "実務ではシーンの深度テクスチャと粒子の深度の差でフェードする。ここでは水面の高さと岩の球 SDF で近似しているが、考え方は同じ。フェード距離が長すぎると煙全体が薄くなり、短すぎると切れ目が残る。",
  tips: [
    "透明度は交差の深さの smoothstep で落とす",
    "深度テクスチャが使える環境では、深度差で測るのが本式",
    "近似する場合は、水面の高さや球 SDF など解析的な距離で代用できる",
    "板の縁のアルファも柔らかくしておくと相乗効果がある",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "湯気は InstancedMesh のビルボード 70 枚。岩の球 SDF は uniform uRocks で渡し、水面の高さと合わせて交差フェードを近似する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "デモが実際に使うソース。ピクセルのワールド位置から水面と岩への距離を測り、smoothstep で透明度を落とす。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes:
        "交差フェードの計算を定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。 dxc(SM6.0、警告エラー扱い)でコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 9 × 7、Rows 70・Columns 90 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・effect_on・fade_range・opacity を出す",
        "soft_fade を粒子の不透明度に使うと、交差で薄れる分布が見える",
      ],
      notes:
        "グリッドを湯気の板とみなし、水面と岩の球への距離から soft_fade と色 Cd を書く。hython 22.0.506 で build.py を実行して確認済み。",
      verified: true,
    },
  },
};
export default notes;
