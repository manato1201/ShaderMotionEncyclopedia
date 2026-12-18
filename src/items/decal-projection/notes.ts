/* デカール投影 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/decal-projection.glsl|.hlsl・houdini/decal-projection/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "星と飛沫の絵が、煉瓦の壁の角を回り、木箱の側面と床にまで連続して貼り付く。投影機が動くと絵が表面を滑る。off では平らな板が木箱に刺さって浮いて見える。",
  caution:
    "投影の箱の外は捨て、縁はフェードでぼかす。投影方向と表面の法線が直交に近い面では絵が伸びるので、法線の向きで薄くする。深度の競合を避けるため、ポリゴンオフセットか少し手前にずらす描画が要る。",
  tips: [
    "ワールド座標を投影機の空間に移し、箱の内側だけ絵を貼る",
    "縁のフェードと、法線が投影方向を向く度合いで薄くする",
    "同じシェーダーを壁・床・物すべてに重ねて描く",
    "投影機を動かすと絵が滑る。固定すれば汚れや落書きになる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "壁 2 面・床・木箱 2 つ・樽の複製メッシュに投影シェーダーを重ねる。投影行列は PerspectiveCamera から作り、毎フレーム uniform に渡す。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "デモが実際に使うソース。ワールド座標を投影空間に移し、箱の外を捨て、縁のフェードと法線の向きで薄くする。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes:
        "投影 UV と縁フェードの考え方を定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。絵は手続きで描く。 dxc(SM6.0、警告エラー扱い)でコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 9 × 7、Rows 70・Columns 90 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・effect_on・opacity・fade を出す",
        "decal 属性をマスクに使うと、投影範囲の形が見える",
      ],
      notes:
        "グリッドを壁とみなし、投影箱の内側だけ星と飛沫の絵を評価して Cd と decal マスクを書く。hython 22.0.506 で build.py を実行して確認済み。",
      verified: true,
    },
  },
};
export default notes;
