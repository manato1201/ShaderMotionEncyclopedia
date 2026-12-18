/* 織物の光沢(糸方向に伸びるハイライト) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/irawan-woven-cloth.glsl|.hlsl・houdini/irawan-woven-cloth/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "布の折り目のハイライトの形を見る。onでは光が縦横の糸方向に伸びて筋になり、布が揺れると筋が移動する。offでは丸いぼんやりした光になる。",
  caution: "糸の太さと間隔が解像度より細かいとエイリアシングが出る。織り目テクスチャの繰り返しも目立ちやすい。",
  tips: ["異方性ハイライトの向きはUVの糸方向に合わせる", "ベルベットやサテンでは筋の強さで質感が変わる"],
  methods: {
    three: {
      lang: "ts",
      notes: "織り目テクスチャとバンプを付けたドレープ布に、MeshPhysicalMaterialの異方性ハイライトをonで有効にする。布をゆっくり揺らして筋の移動を見せる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuv上で経糸・緯糸の織り目で法線を揺らし、糸方向に伸びる異方性ハイライトを二つのローブで作る最小再現。uOn=0が比較のoffで、デモの場面そのものではない。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "スペアパラメータ time・loop・on を出し、time にキーを打つ",
        "Cd に色、value に効果の強さが書かれる",
      ],
      notes: "グリッドの各点で経糸・緯糸の織り目で法線を揺らし、糸方向に伸びる異方性ハイライトを二つのローブで作るCdとvalueに書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
