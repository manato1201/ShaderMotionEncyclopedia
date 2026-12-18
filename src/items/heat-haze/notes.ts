/* 熱波のゆらぎ — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/heat-haze.glsl|.hlsl・houdini/heat-haze/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "路面に寄った視点から、遠くの建物・電柱・山と逃げ水の明るい帯が地平線のすぐ上下で左右に波打って滲む。空の上の方と手前のガードレール・路面はほとんど揺れない。比較を切ると輪郭がぴたりと止まり、ただの夏の景色になる。",
  caution: "本物の屈折ではなく景色そのものをずらして描くので、板の外の物は揺れない。実制作では画面全体に歪みを掛けるポストプロセスか、透明な歪み板で背景を屈折させる。強くしすぎると水面のように見える。",
  tips: [
    "歪みは地平線付近にだけ効かせると、熱い空気の層が地面の上にある感じが出る",
    "ずらしは横方向だけにすると、上昇する空気の見え方に近い",
    "時間係数を整数周期にすると 6 秒で揺れの位相が戻る",
    "輪郭のはっきりした遠景(建物・山)があるほど揺れが読める",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "描き込んだ真夏の街並みのテクスチャを PlaneGeometry(3.2 × 1.8)に貼り、地平線の上下だけ上昇するゆらぎで横へずらす。逃げ水の明るさも一緒にちらつかせる。比較の off は uOn を 0 にして歪みを消す。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "同じ計算の最小形。景色を描く関数 scene() の入力座標を、地平線付近だけ横へずらして呼ぶ。デモ本体は描き込んだ街並みのテクスチャに同じゆらぎを掛ける。",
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
        "「スペアパラメータを作る」ボタンで time・loop_seconds・on・strength を出す",
        "できた 24×14 点に Cd・alpha が付くので、Copy to Points で小さな板を写すと景色になる",
      ],
      notes: "build.py は Add → Attribute Wrangle(Detail)を組んで cook し、点の数・time 0 と 6 で色が一致すること・on 0 で絵が変わることを確かめる作りになっている。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
