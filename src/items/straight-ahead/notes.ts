/* ストレート・アヘッド — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/straight-ahead.glsl|.hlsl・houdini/straight-ahead/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "丸い生き物が跳ねながら進み、着地で潰れ、跳ぶ瞬間に伸び、耳が遅れて揺れる。薄い残像の列が描き足された前のコマを示す。ポーズを決める作り方では、動きが整う代わりに跳ねの勢いが均一になる。",
  caution:
    "1コマずつ描くと大きさや位置が少しずつずれ、最後に元へ戻らなくなる。残像(オニオンスキン)で前のコマを見ながら、要所で大きさを測り直すのが実務の工夫。",
  tips: [
    "潰れと伸びを大胆にすると、手描きの勢いが出る。体積はだいたい保つ",
    "耳や尻尾は本体より遅れて動かすと、生き物らしくなる",
    "残像を薄く重ねると、コマの間隔(タイミング)が目で確かめられる",
    "予測できない転がりが魅力。整えすぎるとポーズ式と変わらなくなる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "creatureState(t, on)が位置・潰れ・傾き・コマ番号を返す。on では12コマ/秒で描き進め、潰れと揺らぎがコマごとに変わる。off では決めたポーズの間を均一に埋める。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "同じ計算を板の上で再現する例(デモ本体は three.ts の関数で実物を動かす)。丘を跳ねて進む丸い生き物と、その残像、潰れと伸びを描く。 on = 0 では「決めたポーズの間を埋める」になる。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。 dxc(Linux版 v1.10)でコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 90・Columns 160 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・on・hop_height・jitter_amt を出し、time にキーを打つ",
        "Cd がそのまま絵になる。レンダーでは発光(エミッション)に回すと板の絵として光る",
      ],
      notes: "グリッドの各点に Cd(絵の色)と effect(on/off の色の差の大きさ)を書く。on を 0 にすると「決めたポーズの間を埋める」になる。",
      verified: true,
    },
  },
};
export default notes;
