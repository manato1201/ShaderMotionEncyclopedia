/* ボロノイ(細胞の模様) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/voronoi-cells.glsl|.hlsl・houdini/voronoi-cells/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "球と箱の表面が、太さのそろった光る線で区切られた細胞に分かれ、細胞ごとに少し色の濃さが違う。細胞の中は中心ほど暗く、境目へ向かって明るくなる(F1 の濃淡)。時間とともに特徴点が回り、線がゆっくりと形を変えていく。off の値ノイズは濃淡がにじむだけで、くっきりした区切りがない。",
  caution: "1 画素で 27 マスを調べるので、ふつうのノイズよりかなり重い。2D の模様で足りるなら 3×3 の 9 マスで済む。特徴点をマスの外まで散らす(jitter が 1 を超える)と 3×3×3 では足りず、線が途中で切れる。sin を使ったハッシュは精度の低い GPU で模様が崩れることがあるので、気になるときは整数のハッシュにする。",
  tips: [
    "境目は F2 − F1 で取る。F1 だけでは細胞の中心からの距離になり、線の太さがそろわない",
    "いちばん近い特徴点のマスの番号(cell)をハッシュに通すと、細胞ごとの色や高さを決められる",
    "動かすときは特徴点の位置を位相 sin(phase + 2π·h) で回す。位相を 2π 進めると元に戻り、ループが閉じる",
    "模様は物体の座標で取る。ワールドの座標だと、物が回ったときに模様が表面を滑る",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "ShaderMaterial に GLSL タブのソースをそのまま渡し、毎コマ uPhase に 0 → 2π を入れる。球と箱で同じ素材を共有している。光と霧の uniform はデモの舞台と共有している。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。voronoi() が周りの 3×3×3 マスを調べて F1・F2 といちばん近いマスを返す。uCells = 0 で比較用の値ノイズになる。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "dxc で vs_6_0 / ps_6_0 としてコンパイルを確認(警告もエラー扱い)。3 重のループは [unroll] で展開している。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Sphere を置き、Primitive Type を Polygon Mesh にする(Rows 96・Columns 128)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで scale・jitter・phase・edge_width を出す",
        "phase に 0 → 2π のキーを打つと細胞がうごめく。Cd で境目の線と細胞の色が見える",
      ],
      notes: "hython(Houdini 22.0)で組んで cook し、jitter 0 のとき f1 が「最寄りのマスの中心までの距離」と一致すること(格子探索が正しい)、jitter 0.8 で f1 ≤ f2 がどの点でも成り立ち、境目の点と細胞の中の点の両方があること、phase 1.5 で模様が動き 2π で元に戻ることを確かめている(houdini/voronoi-cells/build.py)。",
      verified: true,
    },
  },
};
export default notes;
