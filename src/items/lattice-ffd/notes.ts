/* 格子変形(FFD) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/lattice-ffd.glsl|.hlsl・houdini/lattice-ffd/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "格子の枠は固定で、on では上の制御点の球だけが動き、それに合わせて箱の上面が引かれ、側面の格子模様も滑らかに歪む。off は枠の中で箱が滑るだけで、模様の格子は歪まない。",
  caution: "格子の外に出た頂点は重みを 0〜1 に丸めているため、外側では変形が頭打ちになる。制御点の移動が大きいと面が裏返るので、格子の間隔の半分程度までが目安。",
  tips: ["重みは各軸の割合の積で書くと、制御点ごとの影響がそのまま式に現れる", "下の制御点を固定すれば、接地したまま上だけを倒すような変形になる", "格子を細かくするほど局所的な変形になり、粗いほど全体の姿勢変更になる"],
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
        "Geometry の中に Grid(XY・1.4 × 1.4・Rows 37・Columns 37)。箱の断面(z = 0)の代わり を置く",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る。「スペアパラメータを作る」ボタンで amount・strength・on を出す",
        "変形前の位置が v@rest、移動量が f@disp に残るので、色や選択に使える。法線が要るときは後ろに Normal SOP(Points)をつなぐ",
      ],
      notes: "シェーダーと同じ deform の計算を VEX で書いたもの。verify:hlsl と verify:houdini で確認した。build.py は amount 1.0・strength 1.0 で最大の移動量が 0.2 を超えることを assert する。",
      verified: true,
    },
  },
};
export default notes;
