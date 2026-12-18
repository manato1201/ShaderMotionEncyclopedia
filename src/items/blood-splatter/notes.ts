/* 血しぶき — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/blood-splatter.glsl|.hlsl・houdini/blood-splatter/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "着弾の瞬間に赤い粒が放射状へ飛び、弧を描いて落ちる。壁には中心の濃い染みと周りの小さな点が残り、しばらくして薄れて消える。比較を切ると壁はきれいなままで、何も起きない。",
  caution: "粒の数を増やすとフラグメントのループがそのまま重くなる。染みを板に描くので、壁の凹凸には沿わない。表現の強さは作品の年齢区分や場面に合わせて amount で調整する。",
  tips: [
    "飛ぶ粒と残る染みを分けると、衝撃と跡の両方が読める",
    "粒の初速にばらつきを与えると、均一な放射状にならない",
    "染みは着弾の少し後に濃くすると、付着した感じが出る",
    "ループの終わりで染みを薄れさせると、継ぎ目なく繰り返せる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "PlaneGeometry(3.0 × 1.9)に ShaderMaterial を貼り、uTime を進める。比較の off は uOn を 0 にして染みと飛沫を消す。光と霧の uniform はデモの舞台と共有している。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使うソース。飛沫 42 粒はフラグメントのループで飛ばし、染みはノイズで縁を崩して時間で濃淡を付ける。",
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
        "「スペアパラメータを作る」ボタンで time・loop_seconds・on・amount を出す",
        "できた 24×14 点に Cd・alpha が付くので、Copy to Points で小さな板を写すと壁になる",
      ],
      notes: "build.py は Add → Attribute Wrangle(Detail)を組んで cook し、点の数・time 0 と 5 で色が一致すること・on 0 で絵が変わることを確かめる作りになっている。",
      verified: true,
    },
  },
};
export default notes;
