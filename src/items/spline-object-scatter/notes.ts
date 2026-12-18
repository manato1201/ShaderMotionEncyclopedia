/* スプライン沿いの配置 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/spline-object-scatter.glsl|.hlsl・houdini/spline-object-scatter/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "on では柵の柱が道の両脇に等間隔で並び、ランタンが接線の向きに揃う。荷車も等速で進む。off では柱が道の真ん中に立ち、曲がりの内側で詰まって間隔がばらばらになる。",
  caution:
    "カーブのパラメータ t は弧長に比例しない。制御点の間隔が不均一だと、t 等分では速さも間隔も乱れる。弧長テーブル(getPointAt 相当)で刻むこと。向きは接線から作り、横ずれは接線の法線方向へ。地形の高さも同じ位置で拾う。",
  tips: [
    "配置と移動は弧長で刻む。t 等分は曲がりで詰まる",
    "向きは接線、横ずれは法線(接線を 90 度回す)で作る",
    "道のリボンは uv.x を横方向、uv.y を弧長にして轍を引く",
    "柱の傾きや高さに小さな乱数を足すと手作り感が出る",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "道のリボンは ribbonGeometry がカーブから作り、uv.x=横・uv.y=弧長。柵とランタンは getPointAt(弧長)で刻み、接線で向き、法線で横ずれする。荷車も弧長で等速に進む。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "道のリボンのシェーダー。轍の 2 本線、中央の草、縁のアルファフェードを uv だけで描く。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes:
        "リボンのシェーダーを定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。uv の約束は GLSL 版と同じ。 dxc(SM6.0、警告エラー扱い)でコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 9 × 7、Rows 70・Columns 90 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・effect_on・rut・edge_fade を出す",
        "実際の配置は Resample で弧長等分したカーブに Copy to Points する",
      ],
      notes:
        "グリッドを道のリボンとみなし、横位置から轍と縁フェードを評価して Cd と path マスクを書く。hython 22.0.506 で build.py を実行して確認済み。",
      verified: true,
    },
  },
};
export default notes;
