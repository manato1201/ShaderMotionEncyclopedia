/* オーロラのカーテン — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/aurora-curtain.glsl|.hlsl・houdini/aurora-curtain/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "下端だけが波打って明るく、上へ行くほど薄れて紫に寄っていく。縦の筋はまっすぐではなく、高さとともに少し曲がりながら明滅するので、幕全体が風に揺れているように見える。星は幕の明るい所で沈み、暗い所で残る。",
  caution:
    "縦筋の周波数(rayFreq 140)を上げすぎると、画面の画素より細くなってちらつきやモアレが出る。板が画面の端で切れると「空」ではなく「画面」に見えるので、板は視野より大きく置くか、左右の端を包絡で落としておく。",
  tips: [
    "時間の係数はすべて整数倍にする。8 秒ループの頭と尻で位相がそろい、継ぎ目が出ない",
    "下端は鋭く、上は exp(−3.4h) でゆっくり落とす。この非対称さがカーテンらしさの芯になる",
    "筋の横位置を高さで少しずらす(warp)と、まっすぐな縞ではなく曲がった光の筋になる",
    "色は高さで引く。下の緑から上の紫へのグラデーションを明るさとは別に決めると調整しやすい",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "ShaderMaterial に GLSL タブのソースをそのまま渡し、uTime と uAurora(比較の on/off)を切り替える。光と霧の uniform はデモの舞台と共有している。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "デモが実際に使うソース。`//== vertex ==` と `//== fragment ==` の見出しで 2 段に分けて渡す。星だけの暗い空に、縦筋・下端の波・高さの包絡を掛けた幕を足す。",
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
        "「スペアパラメータを作る」ボタンで time・loop・intensity・ray_freq・wave_amp・aurora_on を出し、time にキーを打つ",
        "Cd は 1 を超える色を含むので、レンダーで発光(エミッション)に回すと幕が光る",
      ],
      notes: "グリッドの各点に Cd(空・星・幕の色)と aurora(幕の明るさ)を書く。aurora_on を 0 にすると星だけの暗い空になる。",
      verified: true,
    },
  },
};
export default notes;
