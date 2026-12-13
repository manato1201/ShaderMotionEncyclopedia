/* 窓明かりの移動(太陽の向きで影が滑る) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/window-light-move.glsl|.hlsl・houdini/window-light-move/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "左の窓から差す明るい四角が、桟の影を連れて床とマネキンの上をゆっくり滑る。明るい場所の形は窓の形のままで、位置だけが移る。off では日差しが止まり、時刻の止まった室内になる。",
  caution: "太陽の仰角が低いほど影は長く伸びて形が崩れる。窓枠と光の向きの関係を先に決め、明るい四角が舞台からはみ出さない範囲で振る。影の解像度が低いと桟の影がにじんで形が読めない。",
  tips: [
    "窓枠を実際に置いて影を落とすと、桟の影まで自動で付いてくる",
    "方位は cos の往復にすると、朝と夕方でゆっくりになる時間の感じが出る",
    "明るい四角の移動量は、窓からの距離と方位の変化の積で決まる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "太陽の方位は cos の往復で決め、平行光源の位置を窓の外側に置く。窓枠は通常の小道具で、影がそのまま日差しの形になる。off は方位 0 で固定。verify:render で描画・決定性・舞台裏の独立を確認した。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "桟の影を帯の模様として計算し、太陽の方位で帯と明るさを滑らせる例。デモでは使っていないので、検証は最小の舞台(箱の列)で描き、時間を進めると絵が変わることを確かめる予定。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を定数バッファと入口 VSMain / PSMain で書いたもの。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Grid SOP で床を作る(Size 9×3、Rows 31・Columns 91)",
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、loop・amp_deg・ambient をスペアパラメータで出す",
        "再生すると Cd の明るい帯が桟の切れ目を連れて滑る(f@light が明るさ)",
      ],
      notes: "床の点ごとに帯の模様と拡散を計算する。VEX には smoothstep がないので smooth を使う。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
