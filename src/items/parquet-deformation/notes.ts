/* 少しずつ姿を変えるタイル床(パーケット変形) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/parquet-deformation.glsl|.hlsl・houdini/parquet-deformation/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "波が横切るにつれてタイルが市松ごとに逆向きへ回り、色が移る様子を見る。回転中は角が重なって見える点も確認する。",
  caution: "変形が急だとタイルが自己交差し、敷き詰めとして破綻する。",
  tips: ["変形の場を滑らかに設計し、回転角を場所ごとに少しずつ変える", "市松ごとに回す向きを変えると模様が編み上がって見える"],
  methods: {
    three: {
      lang: "ts",
      notes: "床のタイル15x9枚を、波の位置に対する進み具合で回転させ色を移す。市松の色で回す向きを変えて模様を編む。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "15×9 のタイルを、波の位置に対する進み具合で市松ごとに逆向きへ回し色を移す最小形。 glslangValidator で頂点・フラグメント両段のコンパイルを確認した。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。dxc(Linux版 v1.10、警告もエラー扱い)で VSMain/PSMain のコンパイルを確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・on を出し、time にキーを打つ",
        "Cd と value(効果の強さ)が書かれる。レンダーでは Cd を色・発光に回す",
      ],
      notes: "グリッドの各点に Cd(見た目の色)と value(効果の強さ)を書く。on を 0 にすると比較の off になり value は 0 になる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
