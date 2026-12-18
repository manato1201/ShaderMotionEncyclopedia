/* すりガラス — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/frosted-glass.glsl|.hlsl・houdini/frosted-glass/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では中央を横切る人影と、左の緑・右の赤い花瓶がぼんやりした色の塊になって透け、輪郭は読めない。手前の植木と赤い花瓶は鮮明なので、溶けているのがガラスの向こう側だけだと分かる。off では同じ景色がはっきり見える。",
  caution: "全体を一様にぼかすだけだとピント外れの写真に見える。粒のノイズと、端や斜め方向での白い散乱を足すこと。ぼかしは距離で変えると奥行きが出る。",
  tips: [
    "ぼかし幅は向こうの物体までの距離に比例させる",
    "高周波の粒ノイズを薄く重ねると表面のざらつきになる",
    "フレネルで斜め方向を白くすると、散乱の強さが伝わる",
    "人影のような動く塊があると、透け具合が一目で分かる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "板に ShaderMaterial を貼り、向こうの景色も同じシェーダーで描いてぼかす。uOn=0 でぼかしと粒を消す。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使うソース。景色の関数をぼかし幅ぶん広げた滑らかさで評価し、粒ノイズとフレネルの照りを重ねる。",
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
        "Grid(XY 面・2 × 2・33 × 33)を置く(ガラスの面)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・amount・on を出す",
        "Cd が透けた色、f@value がぼかし量になる",
      ],
      notes: "グリッドの各点でぼかした景色と粒の値を計算し、Cd に透けた色、value にぼかし量を書く。on=0 でぼかしが消える。",
      verified: true,
    },
  },
};
export default notes;
