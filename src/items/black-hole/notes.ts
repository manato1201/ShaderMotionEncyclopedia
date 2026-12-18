/* ブラックホール — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/black-hole.glsl|.hlsl・houdini/black-hole/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "中心の黒い円は星も光もなく、縁に細い光の輪が残る。円盤は手前が黒い円を横切り、向こう側は重力で曲げられて黒い円の上下にも弧として見える。回る筋は左側が明るく右側が暗い。",
  caution:
    "円盤をただの楕円の輪にすると土星の輪に見える。向こう側が上下に回り込む弧と、手前側が黒い円を遮る順序がブラックホールらしさの芯。黒い円の中に星を残さないこと。",
  tips: [
    "星空の座標を中心へ引き込む歪みを先に掛けると、円盤も星も一緒に曲がって見える",
    "円盤の筋は角度と半径の対数で作ると、回転しながら内側へ吸い込まれる流れになる",
    "左側を明るく右側を暗くするドップラーの差で、回転の向きが一目で分かる",
    "黒い円は最後に上書きし、縁の細い輪だけ残すと地平面らしくなる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "ShaderMaterial に GLSL タブのソースをそのまま渡し、uTime と uOn(比較の on/off)を切り替える。調整できるのは 円盤の明るさ(uDiskGlow)と 黒い円の半径(uHoleRadius)で、光と霧の uniform はデモの舞台と共有している。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "デモが実際に使うソース。`//== vertex ==` と `//== fragment ==` の見出しで 2 段に分けて渡す。星空を中心へ引き込む歪み、回転する筋を持つ降着円盤(向こう側は上下の弧)、黒い円と縁の光の輪を重ねる。 uOn = 0 では「ただの星空」になる。",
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
        "「スペアパラメータを作る」ボタンで time・loop・on・disk_glow・hole_radius を出し、time にキーを打つ",
        "Cd がそのまま絵になる。レンダーでは発光(エミッション)に回すと板の絵として光る",
      ],
      notes: "グリッドの各点に Cd(絵の色)と effect(on/off の色の差の大きさ)を書く。on を 0 にすると「ただの星空」になる。",
      verified: true,
    },
  },
};
export default notes;
