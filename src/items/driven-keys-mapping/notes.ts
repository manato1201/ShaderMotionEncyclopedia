/* 連動リグ(ドリブンキー) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/driven-keys-mapping.glsl|.hlsl・houdini/driven-keys-mapping/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "手前のレバー(珊瑚色ノブ)を倒す量に合わせて、ノブから中央の手へ伸びる珊瑚色の矢印の先で、同じ珊瑚色の指先まで全関節が同時に曲がり、指がボールの上から巻き付くか。左の半透明の手はドライバ0(開いた手)、右はドライバ1(握り切った手)で、中央がその中間の段階。off ではレバーの動きは同じでも矢印と段階の手が消え、指が順にしか曲がらず握れないことを見る。レバーと矢印と段階の手はドライバ入力と連動関係の実景化で、関節角の計算は three.ts の比率どおり。",
  caution: "対応付けを増やすと、どの操作が何を動かすか追いにくくなる。範囲外の外挿は予期しない値になりやすい。",
  tips: ["対応関係は一覧できる形で管理する", "入力範囲の外では値を丸める"],
  methods: {
    three: {
      lang: "ts",
      notes: "ドライバ値に基節38°・中節48°・末節30°の比率を掛けて全関節へ与え、順運動学で指の節を置く。off は指ごとに基節だけを順に曲げる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "握る量ドライバから区分線形の対応カーブで5指×3関節の角度を決め、順運動学で関節位置を求める。関節比は three.ts と同じ38°/48°/30°相当。off は人差し指だけが動く。",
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
        "スペアパラメータ time・loop・on・driver を出し、time にキーを打つ (on は 1 が技法側、0 が比較側)",
        "@P が技法の位置へ移り Cd・value・pscale が書かれる。Copy to Points で球を置くと形が見える",
      ],
      notes: "グリッドの各点をGLSL版と同じ計算で技法の位置へ移し、Cd・value・pscale を書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
