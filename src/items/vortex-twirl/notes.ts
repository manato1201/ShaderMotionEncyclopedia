/* 渦のねじり — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/vortex-twirl.glsl|.hlsl・houdini/vortex-twirl/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "渦巻き模様が、on では中心で強く巻き付き、縁の回転角は最大でも約 0.43 rad(辺の中点)まで弱まる。off は模様の巻き付き方が変わらず板全体が回るだけなので、流れの強弱は生まれない。",
  caution: "中心の回転角が大きいと面が自己交差する。距離による減衰を付けても、このデモの縁の角は約 0.43 rad 残る。縁を止めたい場合は減衰を強くすること。分割が粗いと中心付近の面が大きく歪む。",
  tips: ["回転角は exp(−1.1r) のように距離で減衰させると、渦の芯と外側の静けさが分かれる", "中心を少し持ち上げると、平らな板でも渦の立体感が出る", "模様を渦巻きにしておくと、ねじりの量が模様の巻き付きで読める"],
  methods: {
    three: {
      lang: "ts",
      notes: "ShaderMaterial に GLSL タブのソースをそのまま渡し、uAmount を時間で、uOn を比較の切り替えで動かす。法線は変形後の位置の有限差分で求め直すので、陰影が変形後の形に合う。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。deform 関数が変形の芯で、uOn = 0 が比較の off。模様は変形前の座標で決めるので、形と一緒に動く。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL と同じ計算(霧を含む)を定数バッファと頂点/ピクセルシェーダーで書いたもの。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid(XZ・2.4 × 2.4・Rows 73・Columns 73) を置く",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る。「スペアパラメータを作る」ボタンで amount・strength・on を出す",
        "変形前の位置が v@rest、移動量が f@disp に残るので、色や選択に使える。法線が要るときは後ろに Normal SOP(Points)をつなぐ",
      ],
      notes: "シェーダーと同じ deform の計算を VEX で書いたもの。verify:hlsl と verify:houdini で確認した。build.py は amount 1.0・strength 1.6 で最大の移動量が 0.15 を超えることを assert する。",
      verified: true,
    },
  },
};
export default notes;
