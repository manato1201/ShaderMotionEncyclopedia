/* 頂点の波(旗のはためき) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/vertex-wave-flag.glsl|.hlsl・houdini/vertex-wave-flag/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "柱に留めた縁はまったく動かず、うねりの山が竿の側から先端へ流れていく。先端に近いほど大きく振れ、斜めの帯の柄が波に沿って曲がる。光の当たり方も山と谷で変わる(法線を作り直しているため)。小さく速いはためきが先端にだけ乗っている。",
  caution: "頂点を動かすのはシェーダーの中だけなので、影の描画・当たり判定・選択の枠などは元の平らな板のままになる(このデモは旗の影を切っている)。影も揺らすには影の描画用の素材にも同じ変形を入れる。分割が粗いと波の山が角張るので、波の数に合わせて横の分割を増やす。",
  tips: [
    "振れ幅に u^1.3 のような根元で 0 になる係数を掛けると、竿に留まって見える",
    "位相に高さ v も少し混ぜると、上下でずれた斜めのうねりになり、作り物らしさが減る",
    "法線は近くの 2 点も同じ式で動かして接線の外積から作る。元の法線のままだと波があっても陰影が平らになる",
    "時間は「ループ秒数で何周」の形にしておくと、繰り返し再生しても継ぎ目が出ない",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "ShaderMaterial に GLSL タブのソースをそのまま渡し、毎コマ uTime に秒を入れる。板は竿の側が x = 0 になるようにずらして作る(createFlagGeometry)。両面を描く。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。波の式 wave(uv) を 3 回(その点・u 方向・v 方向)呼んで、ずれと法線を作る。uWaveOn = 0 で止まった板になる。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "dxc で vs_6_0 / ps_6_0 としてコンパイルを確認(警告もエラー扱い)。頂点シェーダーに GLSL と同じ Wave 関数を置き、TEXCOORD0 の uv で位相を決める。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 1.9 × 1.05、Rows 41・Columns 73 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで width・height・amp・waves・flutter・loop を出し、width と height は Grid の Size と同じにする",
        "@Time を使っているので、再生すると波が流れる",
      ],
      notes: "hython(Houdini 22.0)で組んで cook し、竿の側(u = 0)の点が動かないこと、先端の 1/4 の振れが根元の 1/4 の 3 倍より大きいこと、時刻 0.3 → 1.1 秒で形が変わり、loop(4 秒)後には元の形に戻ることを確かめている(houdini/vertex-wave-flag/build.py)。",
      verified: true,
    },
  },
};
export default notes;
