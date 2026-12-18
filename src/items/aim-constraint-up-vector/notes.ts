/* 目標を向き続けるエイム拘束 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/aim-constraint-up-vector.glsl|.hlsl・houdini/aim-constraint-up-vector/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "砲身が常にドローンの中心を向いているか、背びれが真上を保ってロールしていないかを見る。",
  caution: "目標方向がアップベクターと平行に近づくと向きが定まらず跳ぶ場合がある。重みで部分的に向ける調整が要ることがある。",
  tips: ["上方向の基準を明示する", "アップベクターと平行に近い方向では重みを弱める"],
  methods: {
    three: {
      lang: "ts",
      notes: "ドローンの位置からヨー=atan2(x,z)、ピッチ=atan2(y,水平距離)を解いて砲塔へ与える。アップベクターは真上に固定し、ロールは常に 0。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "目標方向をforwardとし、up基準からright=normalize(cross(up,forward))、真のup=cross(forward,right)を作ってロールを0に保つエイム拘束の芯。uvを入力に芯の計算を行い、色と変位へ反映する。uOn=0が比較のoff。",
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
