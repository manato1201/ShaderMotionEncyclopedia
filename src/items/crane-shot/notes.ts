/* クレーンショット — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/crane-shot.glsl|.hlsl・houdini/crane-shot/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "最初は屋上の手すり越しに像が見えるだけだが、カメラが上がりながら回り込むと、像の背後の街並みと夕日の窓明かりが広がっていく。被写体は画面の中心に留まり、背景だけが大きく変わる。",
  caution:
    "上がるだけでは像が画面の下へ逃げるので、見る点を像に固定して俯角を自然に増やす。回り込みが速すぎると酔うので、イージングで始動と停止を緩める。",
  tips: [
    "高さ・角度・半径を同じ進み具合で補間すると弧が滑らかになる",
    "見る点を被写体に固定すると俯角が自動で増える",
    "手前に手すりや柱を置くと、上がったときの開け方が際立つ",
    "最後に少し止まる時間を取ると全体を見せられる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "デモは three.ts のポーズ関数で時刻から姿勢・カメラを求め、舞台の小道具へ反映するだけ。絵は時間と比較の on/off だけで決まる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "動きを頂点シェーダーで再現する例。デモでは使わないので、検証ハーネスの箱の列で時間を進めて絵が変わることを確かめる想定。",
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
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・amount・on を出し、time にキーを打つ",
        "Cd が色、effect が効果の強さ。on を 0 にすると比較の off の状態になる",
      ],
      notes: "グリッドの各点に Cd(色)と effect(効果の強さ)を書き、必要な項目では @P も動かす。時間の係数は整数周期なので loop 秒で頭と尻が一致する。",
      verified: true,
    },
  },
};
export default notes;
