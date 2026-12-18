/* エッジを残すぼかし(バイラテラルフィルタ) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/bilateral-edge-preserving-filter.glsl|.hlsl・houdini/bilateral-edge-preserving-filter/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "左右分割の左(処理前、粗い粒)と右(処理後)は、太陽・家・木の位置も粒の並びも完全に同じ構図。onでは右の空・湖・壁など平坦部の粒だけが消えて滑らかになり、屋根や壁や樹冠の輪郭だけが鋭く残る。offでは右の輪郭まで滲む。",
  caution: "細かい模様は輪郭と誤認されて残る。近傍が広いと計算量が増える。",
  tips: ["距離と色の二つの重み", "輪郭を越えて混ぜない"],
  methods: {
    three: {
      lang: "ts",
      notes: "粒の粗い風景画(太陽・湖畔の家・山・木)を板のシェーダーで描き、左右とも同じ半分の座標で同じ構図・同じ粒を描く。左半分は処理前、右半分に9x9近傍の空間重みと色差重みの平均を掛ける。ぼかし半径は3.0〜5.2pxを往復する。offは色差重みを切った通常のぼかし。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuv上で粒の粗い風景を9x9近傍で平均し、空間重みに色差重み(許容0.16)を掛けるかどうかで輪郭の滲みを比べる最小再現。uOn=0が比較のoffで、デモの左右分割の場面そのものではない。",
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
      notes: "グリッドの各点で粒の粗い風景を9x9近傍で平均し、空間重みに色差重み(許容0.16)を掛けるかどうかで輪郭の滲みを比べるCdとvalueに書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
