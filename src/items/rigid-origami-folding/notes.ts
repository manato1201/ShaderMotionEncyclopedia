/* 折り紙の折り畳み(剛体折り) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/rigid-origami-folding.glsl|.hlsl・houdini/rigid-origami-folding/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "硬い面同士が折り線で回り、面が伸びも曲がりもしないまま箱と展開図を行き来する様子を見る。",
  caution: "折り線の配置次第では剛体のまま畳めない。",
  tips: ["ミウラ折りのように一自由度で畳める配置がある", "面が伸びないことが布との違い"],
  methods: {
    three: {
      lang: "ts",
      notes: "底面の辺を軸にしたヒンジで側面と蓋を回す。変わるのは二面角だけで、面は剛体のまま。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "面は曲げず折り線の二面角だけを変える剛体折りの芯。ヒンジ右側の点はヒンジ軸まわりの回転だけで動き、面内の距離が保たれる。uvを入力に芯の計算を行い、色と変位へ反映する。uOn=0が比較のoff。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。dxcでコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 4 × 2.25、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "スペアパラメータ time・loop・on・amount を出し、time にキーを打つ",
        "Cd が色、value が芯の量になる。on を 0 にすると比較の off になる",
      ],
      notes: "グリッドの各点をuvとして同じ芯の計算を評価し、Cdに色、valueに芯の量、変位を点位置へ書く。on=0が比較のoff。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
