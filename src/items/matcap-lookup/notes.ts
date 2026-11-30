/* マットキャップ(視線の法線で色を引く) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/matcap-lookup.glsl|.hlsl・houdini/matcap-lookup/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "右の円盤が、使っている球の絵そのもの。ねじれた輪のどこを見ても、その面の向きに当たる円盤の色が乗っている(左上を向く面は明るく、輪郭は青紫に光る)。輪が回っても光と映り込みは動かず、カメラが左右に回り込むと一緒に付いてくる。off にすると舞台のキーライトで照らした平凡な拡散に戻る。",
  caution: "光と映り込みがカメラに固定されるので、物が回っても光が回らず、舞台の照明(ラボの光の向き)にも反応しない。影も受けない。平らな面は面全体が 1 色になり、絵の外周の色(輪郭の光)はすべての輪郭に出る。法線を視点空間に直すとき、拡大縮小が均一でない物は法線の行列(normalMatrix)を使わないと向きがずれる。",
  tips: [
    "球の絵は画像でも計算でもよい。縁ぎりぎりは色がにじむので、座標を 0.495 倍して少し内側を引く",
    "画面の端に置いた物は視線が斜めになり、絵がゆがむ。視線に垂直な 2 軸で法線を測り直すと(視線の補正)端でも球の見え方がそろう",
    "形の確認や彫刻の作業画面、UI の中の小さな 3D など、照明を組まずに質感をそろえたい所に向く",
    "拡散と混ぜる割合を下げると、舞台の光の陰影を残したまま映り込みだけを足せる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "ShaderMaterial に GLSL タブのソースをそのまま渡す。球の絵は makeMatcapTexture が 256 × 256 の DataTexture として計算で作る(sRGB)。輪と柱の全部のメッシュに同じ素材を当てている。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。uViewFix で「法線の xy そのまま」と「視線に垂直な 2 軸で測り直す」を混ぜられる。比較の off(uMatcapOn = 0)では舞台の光の拡散だけを描く。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "dxc で vs_6_0 / ps_6_0 としてコンパイルを確認(警告もエラー扱い)。Texture2D と SamplerState で絵を引く。DirectX のテクスチャ座標は上が v = 0 なので v を反転している。拡散の代わりに BaseColor と混ぜる簡略形。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Sphere を置き、Primitive Type を Polygon Mesh にする(Rows 64・Columns 96)",
        "Normal SOP をつなぎ、Add Normals to を Points にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで cam_pos・cam_target・view_fix を出し、使うカメラの位置と注視点を入れる",
      ],
      notes: "Houdini のビューポートはシェーダーの代わりに点の色で確かめる。hython(Houdini 22.0)で組んで cook し、カメラに正対する点の matcap_uv が (0.5, 0.5)、真上を向く点の v が 0.98 より大きく、輪郭の点の uv が中心から 0.495 離れること、左上を向く点が右下を向く点より明るいこと、カメラを +X へ回すと絵の中心に来る点も +X 側へ移ることを確かめている(houdini/matcap-lookup/build.py)。裏側の点も xy が中心付近に来るので、vn.z < 0 の点は見えない前提で扱う。",
      verified: true,
    },
  },
};
export default notes;
