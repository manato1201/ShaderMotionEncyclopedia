/* 石材の壁 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/stone-wall.glsl|.hlsl・houdini/stone-wall/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "石は段ごとに半分ずらして積まれ、1つずつ色と明るさが違う。目地は暗く沈み、下の段ほど苔が緑に広がる。光の帯が横切ると石の縁の陰影が際立ち、平らな壁との違いが分かる。",
  caution:
    "石を規則正しい格子にするとタイル張りに見える。段のずれ、石ごとの色のばらつき、目地の太さの揺れが要る。苔は全面に塗らず、下側と目地から広げる。",
  tips: [
    "段ごとに半個ずらすと石積みの並びになる。石の境界は距離で測って目地を沈める",
    "石ごとの色は格子のハッシュで決めると、同じ石の中は均一で隣と違う",
    "凹凸はノイズの高さの勾配で陰影をつけると、法線マップなしでざらつきが出る",
    "苔は下側ほど強く、目地の中から広げると湿った壁らしくなる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "ShaderMaterial に GLSL タブのソースをそのまま渡し、uTime と uOn(比較の on/off)を切り替える。調整できるのは 苔の量(uMossAmt)と 凹凸の強さ(uReliefAmt)で、光と霧の uniform はデモの舞台と共有している。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "デモが実際に使うソース。`//== vertex ==` と `//== fragment ==` の見出しで 2 段に分けて渡す。段ごとにずらした石の並び、石ごとの色、目地、ノイズの凹凸陰影、ひび、下側の苔を重ね、光の帯を横切らせる。 uOn = 0 では「平らなコンクリート壁」になる。",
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
        "「スペアパラメータを作る」ボタンで time・loop・on・moss_amt・relief_amt を出し、time にキーを打つ",
        "Cd がそのまま絵になる。レンダーでは発光(エミッション)に回すと板の絵として光る",
      ],
      notes: "グリッドの各点に Cd(絵の色)と effect(on/off の色の差の大きさ)を書く。on を 0 にすると「平らなコンクリート壁」になる。",
      verified: true,
    },
  },
};
export default notes;
