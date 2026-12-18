/* 草原の草マスク — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/landscape-grass-mask.glsl|.hlsl・houdini/landscape-grass-mask/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "on では湿った窪地に濃い緑の草が密生し、乾いた高台は黄ばんでまばら、道の上には生えない。地面の色も湿り気と道の位置で濃淡が付く(斜面の条件は葉側だけ)。off では道も乾地も同じ高さ・同じ色の草で覆われ、景色の理由が消える。",
  caution:
    "マスクを葉の配置だけに使うと、地面の色と草の密度がずれて浮いて見える。同じマスクを地面シェーダーにも渡すこと。しきい値を硬く切ると境界で葉が突然消えるので、smoothstep で高さと密度をなだらかに落とす。マスクはテクスチャに焼いて頂点シェーダーで引くのが実務の形。",
  tips: [
    "マスクは湿り気 × 緩斜面 × 道でない、の積で作る",
    "同じマスクを地面の色にも使うと配置の理由が絵に残る",
    "境界は葉の高さを smoothstep で落としてぼかす",
    "葉の色もマスクで変える(湿地は濃緑、乾地は黄緑)",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "葉は InstancedMesh で 8,800 枚。マスクは JS で計算して属性 aMask で渡し(実務ではマスクテクスチャを頂点で引く)、地面は湿り気と道の位置を共有する別シェーダーで色を付ける(斜面条件と式の形は葉側と異なる)。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "葉のシェーダー。aMask の smoothstep で高さを落とし、色も湿地の濃緑から乾地の黄緑へ変える。風の突風は位置の位相で進める。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes:
        "葉の色とマスクの考え方を定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。uv.y を高さの割合として使う。 dxc(SM6.0、警告エラー扱い)でコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 9 × 7、Rows 70・Columns 90 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・effect_on・mask_thr・wind を出す",
        "grass 属性を Copy to Points の scale や間引きに使うと、密度マスクになる",
      ],
      notes:
        "各点で湿り気・斜面・道の積から草マスク grass と地面色 Cd を書く。effect_on を 0 にすると grass は 0 になる。hython 22.0.506 で build.py を実行して確認済み。",
      verified: true,
    },
  },
};
export default notes;
