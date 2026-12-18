/* 魂の炎 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/soul-flame.glsl|.hlsl・houdini/soul-flame/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "青いしずく形の炎がゆっくり形を変えながら浮かび、小さな火の粉が上へ昇る。中心の白い核が明滅する。",
  caution:
    "赤や橙を混ぜると普通の炎に戻る。色は青から白の範囲に閉じ、輪郭は鋭くしすぎず透けさせる。",
  tips: [
    "中心を白く、外を青く透けさせると霊的に見える",
    "輪郭の揺れは上ほど大きく、下は安定させる",
    "火の粉は炎より遅く昇らせると浮遊感が出る",
    "明滅は整数周期の sin で4秒に合わせる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "ShaderMaterial に GLSL タブのソースをそのまま渡し、uTime と uOn(比較の on/off)を切り替える。光と霧の uniform はデモの舞台と共有している。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "デモが実際に使うソース。`//== vertex ==` と `//== fragment ==` の見出しで 2 段に分けて渡す。uOn=0 が比較の off。",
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
        "「スペアパラメータを作る」ボタンで time・loop・on・intensity を出し、time にキーを打つ",
        "Cd と fx(効果の強さ)が書かれる。レンダーでは Cd を色・発光に回す",
      ],
      notes: "グリッドの各点に Cd(見た目の色)と fx(効果の強さ)を書く。on を 0 にすると比較の off の状態になる。",
      verified: true,
    },
  },
};
export default notes;
