/* グレースケール — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/grayscale-filter.glsl|.hlsl・houdini/grayscale-filter/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "右の板では果物の赤も緑も色を失い、明るさの違いだけが残る。黄色の本や橙の実は明るく、青い壺は暗く写る。左の実物と見比べると、同じ明るさでも色によって白黒の濃さが違うことが分かる。",
  caution: "単純平均 (R+G+B)/3 だと緑が暗く、青が明るく写って不自然になる。輝度は線形の値で計算し、表示の変換は最後に任せる。色だけに頼った情報(赤=危険など)は白黒で消える。",
  tips: [
    "重み 0.2126 / 0.7152 / 0.0722 は Rec.709 の輝度係数",
    "amount を 0.5 にすると色が半分残る、回想シーン向きの絵になる",
    "コントラストを少し上げると白黒写真らしい締まりが出る",
    "特定の色だけ残す(カラースプラッシュ)は、色相の距離で混ぜ具合を決める",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "小さな描画先に別のカメラの絵を描き、その絵に GLSL タブのシェーダーを掛けた板を舞台に置く。画面全体に掛けるなら、同じ素材を全画面の板に当て、描画先の絵を tScene に渡す。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使うソース。輝度係数で明るさを取り出し、amount で元の色と混ぜる。",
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
        "「スペアパラメータを作る」ボタンで time・loop_seconds・on・amount・contrast を出す",
        "できた 24×14 点に Cd・alpha が付くので、Copy to Points で小さな板を写すと色帯になる",
      ],
      notes: "build.py は Add → Attribute Wrangle(Detail)を組んで cook し、点の数・time 0 と 6 で色が一致すること・on 0 で絵が変わることを確かめる作りになっている。",
      verified: true,
    },
  },
};
export default notes;
