/* 迷路生成(ウィルソン法) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/wilson-loop-erased-maze.glsl|.hlsl・houdini/wilson-loop-erased-maze/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "通路が彫られる順序と、完成後に玉が辿る解の経路。閉路がないので道はちょうど1本。",
  caution: "初期は歩行が長くなりやすく、生成に時間がかかることがある。",
  tips: ["等確率な生成木が得られるのが特徴", "歩行の軌跡を消す処理が要である"],
  methods: {
    three: {
      lang: "ts",
      notes: "ウィルソン法で迷路を生成し、壁を取り除いた順序で沈めて見せる。解はBFSで求める。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "16×11格子でウィルソン法を実行し、通路が育つ順序で表示する。off は壁だけの格子。",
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
        "スペアパラメータ time・loop・on・seed を出し、time にキーを打つ (on は 1 が技法側、0 が比較側)",
        "Cd と value が書かれるので、レンダーでは Cd を発光に回すと結果が見える",
      ],
      notes: "グリッドの各点でGLSL版と同じ計算をし、value と Cd を書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
