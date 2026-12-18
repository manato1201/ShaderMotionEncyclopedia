/* 汀の泡(波打ち際) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/shoreline-foam.glsl|.hlsl・houdini/shoreline-foam/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "波が砂浜に寄せると白い泡の帯が崩れながら広がり、引くときに泡の筋を残す。汀の砂は濡れて暗い。off では水と砂が硬い直線で分かれ、波打ち際の動きがない。",
  caution:
    "泡は汀からの距離で作ると汀の形に沿って出る(このデモは距離式。実務では水深=水面と砂の高さの差でも作れる)。帯を等間隔に並べるだけだと縞模様になるので、ノイズで崩し、粒の泡を散らす。濡れた砂の暗さも同じ汀の位置で決めると、水と砂が連動して見える。",
  tips: [
    "泡は汀からの距離(または水深の浅さ)で作る。汀の形に沿って出る",
    "汀の位置を波の周期で前後させると、寄せては返す動きになる",
    "泡の帯はノイズで崩し、粒を散らして縞にしない",
    "濡れた砂は汀より陸側を暗くし、同じ位置で連動させる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "水面と砂浜で汀の位置の式を共有し、波の周期で前後させる。パラソル・ヤシ・ヒトデは舞台側。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "水面のシェーダー。汀からの距離で泡の帯・筋・粒を作り、ノイズで崩す。浅い所ほど明るく透明。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes:
        "泡の帯の計算を定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。 dxc(SM6.0、警告エラー扱い)でコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 9 × 7、Rows 70・Columns 90 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・effect_on・foam・wave を出し、time にキーを打つ",
        "Cd を発光に回すと、汀の泡の帯が前後する様子が見える",
      ],
      notes:
        "グリッドを海面とみなし(y が汀からの距離)、泡の帯 foam と水の色 Cd を書く。hython 22.0.506 で build.py を実行して確認済み。",
      verified: true,
    },
  },
};
export default notes;
