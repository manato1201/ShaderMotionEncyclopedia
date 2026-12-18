/* スライム — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/slime-body.glsl|.hlsl・houdini/slime-body/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では緑の塊が着地で潰れて横に膨らみ、縁が明るく透けて内部の気泡が見える。off では同じ形が硬い球として上下するだけになる。目が体と一緒に震えることで生き物らしくなる。",
  caution: "透明度を上げすぎると背景に溶けて形が読めない。縁のフレネルと上面のハイライトで輪郭を保つこと。潰れは体積保存(縦×横²≈一定)に近づけないとゴム風船に見える。デモの横の膨らみは潰れ量の 0.55 倍で、厳密な体積保存ではない。",
  tips: [
    "縦に潰す分だけ横へ膨らませる。体積保存が柔らかさの芯",
    "フレネルで縁を明るくすると半透明感が出る。正面は内部の色を見せる",
    "内部の気泡は法線ではなく位置のノイズで描くと中身に見える",
    "跳ねの頂点で伸ばし、着地で潰す。タイミングは放物線に合わせる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "箱に ShaderMaterial を貼って中をレイマーチする。体は距離関数の滑らかな和で、潰れ・跳ね・小滴の出入りを時間で動かす。目は通常のメッシュを体に追従させ、深度の書き込みで前後を合わせる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使うソース。フラグメントで球と楕円体をつないだ形を追い、フレネル・映り込み・厚みによる色の深まり・内部の気泡を重ねる。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。深度は SV_Depth で書く。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Grid(XY 面・2 × 2・33 × 33)を置く(体の断面)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・amount・on を出す",
        "Cd が体の色、f@value が潰れ量になる",
      ],
      notes: "グリッドの各点で潰れ量とフレネルの明るさを計算し、Cd に体の色、value に潰れ量を書く。on=0 で潰れが消える。",
      verified: true,
    },
  },
};
export default notes;
