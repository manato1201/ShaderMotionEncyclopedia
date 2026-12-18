/* レーザービーム — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/laser-beam.glsl|.hlsl・houdini/laser-beam/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "装置の口から目標の的まで、白い芯と赤い縁のまっすぐな線が伸び、着弾点で閃光が明滅する。線は細いのに周囲へにじんで見える。比較を切ると線と閃光が消え、装置と的だけが残る。",
  caution: "円柱の表面を描くので、線の真横から見たときが一番太く、軸方向から見ると点になる。太さは距離や画面の解像度で変えると安定する。加算合成なので明るい背景では白く飛んで見えにくい。",
  tips: [
    "芯を白、縁を色にすると、エネルギー量の多い光線に見える",
    "外側に太く薄い円柱を重ねると、ブルームなしでもにじみが出る",
    "明滅は小さく速く。大きくすると点滅する玩具に見える",
    "着弾点の閃光と焦げ跡があると、線が当たっている理由が読める",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "細い CylinderGeometry に ShaderMaterial を貼り、加算合成で重ねる。太く薄い円柱をもう 1 本重ねるとにじみになる。比較の off は uOn を 0 にして線を消す。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使うソース。法線と視線の内積で芯と縁を分け、時間で小さく明滅させる。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。先頭の // @verify 行が入口とプロファイルを示す。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Add を置く(点は作らない。入れ物として使う)",
        "Attribute Wrangle をつなぎ、Run Over を Detail にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop_seconds・on・intensity を出す",
        "できた 24×14 点に Cd・alpha が付くので、Copy to Points で小さな板を写すと光の線になる",
      ],
      notes: "build.py は Add → Attribute Wrangle(Detail)を組んで cook し、点の数・time 0 と 4 で色が一致すること・on 0 で絵が変わることを確かめる作りになっている。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
