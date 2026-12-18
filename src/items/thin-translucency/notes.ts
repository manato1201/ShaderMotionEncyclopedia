/* 薄い葉の透過光 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/thin-translucency.glsl|.hlsl・houdini/thin-translucency/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "葉の薄い部分は黄緑に明るく透け、中央の主脈と斜めの側脈は暗い線として残る。太陽に近い葉ほど強く光り、揺れるたびに明るさが変わる。表から見た葉は深緑で沈む。",
  caution:
    "葉全体を一様に明るくすると発光する板に見える。葉脈と縁を暗く残し、太陽との位置関係で強さを変えるのが大事。厚い葉や表向きの葉まで透かさない。",
  tips: [
    "透過は「光の向きと視線の向きが向かい合うほど強い」として作ると、逆光でだけ光る",
    "葉脈は暗い線として引くと、透けた明るさの中で構造が見える",
    "薄い所ほど明るく、縁と主脈は暗く、と厚みの差をつける",
    "揺れに合わせて明るさを変えると、風と光が連動して見える",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "ShaderMaterial に GLSL タブのソースをそのまま渡し、uTime と uOn(比較の on/off)を切り替える。調整できるのは 透過の強さ(uTransAmt)と 葉脈の濃さ(uVeinAmt)で、光と霧の uniform はデモの舞台と共有している。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "デモが実際に使うソース。`//== vertex ==` と `//== fragment ==` の見出しで 2 段に分けて渡す。葉の地色に葉脈の暗い線を引き、太陽の位置に近い薄い部分ほど黄緑に透かす。 uOn = 0 では「表から見た暗い葉」になる。",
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
        "「スペアパラメータを作る」ボタンで time・loop・on・trans_amt・vein_amt を出し、time にキーを打つ",
        "Cd がそのまま絵になる。レンダーでは発光(エミッション)に回すと板の絵として光る",
      ],
      notes: "グリッドの各点に Cd(絵の色)と effect(on/off の色の差の大きさ)を書く。on を 0 にすると「表から見た暗い葉」になる。",
      verified: true,
    },
  },
};
export default notes;
