/* スクロール連動UI(送る量で場面が進む) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/scroll-scrubbed-motion.glsl|.hlsl・houdini/scroll-scrubbed-motion/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "右端で指が押さえる太いスクロールバーのつまみと、上から塗り進む進行の帯、カードの出現位置の対応を見る。onではつまみが下がるほどカードが現れてヒーローが縮み、戻すと正確に逆再生される。",
  caution: "連動が強すぎると通常の読み進めが妨げられる。進行が入力に依存するため、到達しない場面が生じうる。",
  tips: ["進行度はスクロール量の割合で正規化する", "逆再生でも破綻しないよう状態は進行度だけで決める"],
  methods: {
    three: {
      lang: "ts",
      notes: "スマートフォンの画面にカードを並べ、スクロール進行度でカードの位置・ヒーローの縮小・つまみと指の位置・進行の帯の長さを決める。offでは進行度を時間で進めてつまみとずらす。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "スクロール量0〜100%の往復にカードの出現を連動させる。off は時間で勝手に進みスクロールバーとずれる。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ計算を定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。dxcでコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "スペアパラメータ time・loop・on・cards を出し、time にキーを打つ (on は 1 が技法側、0 が比較側)",
        "Cd と value が書かれるので、レンダーでは Cd を発光に回すと結果が見える",
      ],
      notes: "グリッドの各点でGLSL版と同じ計算をし、value と Cd を書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
