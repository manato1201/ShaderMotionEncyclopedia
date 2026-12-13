/* 磁力線(双極子の場の線) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/magnetic-field-lines.glsl|.hlsl・houdini/magnetic-field-lines/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では線が北極から出て横へ膨らみ、南極へ戻る閉じた曲線になり、明るさの波がその向きに流れる。off では中心から放射状に伸びる直線になり、磁石ではなく点光源の場に見える。極の近くほど線が集まる点も双極子の特徴になる。",
  caution: "ここでは高さ方向を 1.6 倍に伸ばして見やすくしているため、実際の双極子の形とは縦横比が違う。説明図で使うときは誇張していることを添える。線の本数を増やすと極の近くが潰れるので、殻の数と方位の数を分けて調整する。",
  tips: [
    "磁力線は r = L sin²θ の閉じた式で置ける。積分しなくても形が決まる",
    "向きは θ の中心差分で取る。解析的な微分より短く書ける",
    "明るさの波を線に沿って流すと、向き(北から南)が読める",
    "極に近い所を赤くすると、磁石の極との対応が一目で分かる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "細い箱を InstancedMesh で 1152 区間描く。線の形は頂点シェーダーの双極子の式で決まる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。uOn = 0 で放射状の直線になる(比較の off)。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL と同じ計算を定数バッファと頂点/ピクセルシェーダーで書いたもの。霧は除いている。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Grid(ZX 面・4 × 4・61 × 61)を置く(点が線の区間の種になる)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで spread・phase を出す(spread 1)",
        "点が磁力線の上に並び、f@value が中心からの距離になる",
      ],
      notes: "build.py はノードを組んで cook し、属性と値の範囲を assert で確かめる作りになっている。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
