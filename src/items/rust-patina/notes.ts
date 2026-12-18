/* 錆 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/rust-patina.glsl|.hlsl・houdini/rust-patina/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "鋼板のあちこちに茶色い斑が広がり、リベットの下からは錆の垂れ筋が伸びている。光が動くと鋼の部分だけが光り、錆の部分は鈍いまま。比較を切ると斑も筋も消え、均一な鋼板になる。",
  caution: "色だけを変えると汚れに見える。粗さ(光沢)も同時に変えるのが要。斑のスケールを物体の大きさに合わせないと、大きな壁では砂のように細かくなる。",
  tips: [
    "錆のマスク 1 枚で色と粗さの両方を駆動すると、質感が一致する",
    "垂れ筋はリベットや継ぎ目の下に置くと、雨の通り道として読める",
    "斑は 2 段階のノイズで、大きな広がりと細かい粒を分ける",
    "縁に明るい茶色を置くと、錆が盛り上がって見える",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "PlaneGeometry(2.2 × 1.5)に ShaderMaterial を貼り、uTime を進めると光が往復して光沢の差が見える。比較の off は uOn を 0 にして錆を消す。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使うソース。錆のマスク 1 枚で色と光沢の両方を駆動し、垂れ筋はリベット位置から下へ伸ばす。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。先頭の // @verify 行が入口とプロファイルを示す。 dxc(Linux版 v1.10)でコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Add を置く(点は作らない。入れ物として使う)",
        "Attribute Wrangle をつなぎ、Run Over を Detail にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop_seconds・on・rust・streak を出す",
        "できた 24×14 点に Cd・alpha が付くので、Copy to Points で小さな板を写すと鋼板になる",
      ],
      notes: "build.py は Add → Attribute Wrangle(Detail)を組んで cook し、点の数・time 0 と 6 で色が一致すること・on 0 で絵が変わることを確かめる作りになっている。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
