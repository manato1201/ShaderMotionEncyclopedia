/* ステップ関数のマスク — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/step-mask.glsl|.hlsl・houdini/step-mask/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "丘の斜面が 5 段の太い帯に分かれ、水際の砂色から草・森・岩を経て雪の白へ、境目で急に切り替わる。帯の境目には濃い線が走る。比較を切ると同じ丘がなめらかなグラデーションになり、段々がステップ関数で作られていることが分かる。",
  caution: "段の境目では色が急に変わるので、解像度が足りないと境目がギザギザにちらつく。境目だけ smoothstep で少しなじませると安定する。段数を増やすほど元の連続値に近づき、段々の味は薄れる。",
  tips: [
    "step(edge, x) は x が edge 以上で 1、それ未満で 0 の二値マスク",
    "floor(x * n) / n で連続値を n 段に量子化できる",
    "帯の境目は fract(x * n) の端で検出して線を引く",
    "ディゾルブやトゥーンの影の段付けも同じ考え方",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "PlaneGeometry の頂点を持ち上げた地形に ShaderMaterial を貼る。比較の off は uOn を 0 にして段々を消す。光と霧の uniform はデモの舞台と共有している。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使うソース。floor(h * steps) / (steps - 1) で高さを量子化し、fract で帯の境目に線を引く。",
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
        "「スペアパラメータを作る」ボタンで time・loop_seconds・on・steps・edge を出す",
        "できた 24×14 点に Cd・alpha が付くので、Copy to Points で小さな板を写すと帯の絵になる",
      ],
      notes: "build.py は Add → Attribute Wrangle(Detail)を組んで cook し、点の数・time 0 と 6 で色が一致すること・on 0 で絵が変わることを確かめる作りになっている。",
      verified: true,
    },
  },
};
export default notes;
