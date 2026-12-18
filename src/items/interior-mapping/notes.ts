/* インテリアマッピング — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/interior-mapping.glsl|.hlsl・houdini/interior-mapping/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "夕方のビルの窓ごとに、ランプ・棚・観葉植物のある部屋が見え、視点を左右に振ると窓枠に対して部屋が奥でずれる。off では窓が一様に光る平らな面になる。",
  caution:
    "部屋は箱 1 つで近似するので、家具は奥の壁に描いた絵で済ませるのが定石。視線の交差は接線空間で計算し、窓の矩形の外では壁を描く。点灯していない窓はガラスの反射だけにすると、夜のビルらしくなる。",
  tips: [
    "窓の面から視線を箱に飛ばし、最初に当たる内壁で色を決める",
    "家具は奥の壁の絵。床と天井は明暗の勾配で十分",
    "部屋ごとにハッシュで点灯・壁の色・家具の配置を変える",
    "ガラスの反射(フレネル)を薄く重ねると窓らしくなる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "正面と側面に同じシェーダーを貼り、列数 uCols だけ変える。カメラは update で左右に振り、窓枠と部屋の視差を見せる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "デモが実際に使うソース。視線を接線空間に移し、部屋の箱の内壁と交差させて、奥の壁の家具・床・天井・側壁を描き分ける。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes:
        "部屋の箱との交差と家具の描画を定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。 dxc(SM6.0、警告エラー扱い)でコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 9 × 7、Rows 70・Columns 90 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・effect_on・depth・lit を出す",
        "Cd を発光に回すと、窓の格子と点灯した部屋が見える",
      ],
      notes:
        "グリッドをビルの正面とみなし、窓の格子・点灯・奥の壁の家具を評価して Cd と lit_room を書く。視線は固定の斜め方向。hython 22.0.506 で build.py を実行して確認済み。",
      verified: true,
    },
  },
};
export default notes;
