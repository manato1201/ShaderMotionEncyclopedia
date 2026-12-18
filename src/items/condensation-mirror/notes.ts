/* 鏡の結露 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/condensation-mirror.glsl|.hlsl・houdini/condensation-mirror/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "鏡全体が乳白色に曇り、窓の明かりと人影の映り込みがぼんやり沈む。水滴は格子の中で光る小さな点として散らばり、拭き跡の帯が左右へ動く所だけ曇りが消えて映り込みがはっきり戻る。帯の縁では水が寄せ集められたように少し明るくなる。",
  caution:
    "曇りを均一な白にすると、鏡ではなく白い板に見える。ノイズで濃淡をつけ、映り込みを完全には消さず薄く残すのが大事。水滴を大きくしすぎると雨粒の表現に寄るので、結露は細かく密に置く。",
  tips: [
    "曇りは「映り込みを白へ寄せる割合」として作ると、拭き跡で割合を下げるだけで戻せる",
    "水滴は格子ごとに位置と大きさをハッシュで決めると、テクスチャなしで密に散らせる",
    "拭き跡は帯の中心からの距離で曇りを消し、縁に明るい線を足すと指の跡らしくなる",
    "曇りの濃さは下側を少し強くすると、湯気が溜まる感じが出る",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "ShaderMaterial に GLSL タブのソースをそのまま渡し、uTime と uOn(比較の on/off)を切り替える。調整できるのは 曇りの濃さ(uFogAmt)と 水滴の多さ(uDropAmt)で、光と霧の uniform はデモの舞台と共有している。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "デモが実際に使うソース。`//== vertex ==` と `//== fragment ==` の見出しで 2 段に分けて渡す。映り込み(窓の明かりと人影)の上に、ノイズの濃淡を持つ曇りと格子状の水滴を重ね、動く拭き跡の帯で曇りを消す。 uOn = 0 では「拭きたての鏡」になる。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 90・Columns 160 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・on・fog_amt・drop_amt を出し、time にキーを打つ",
        "Cd がそのまま絵になる。レンダーでは発光(エミッション)に回すと板の絵として光る",
      ],
      notes: "グリッドの各点に Cd(絵の色)と effect(on/off の色の差の大きさ)を書く。on を 0 にすると「拭きたての鏡」になる。",
      verified: true,
    },
  },
};
export default notes;
