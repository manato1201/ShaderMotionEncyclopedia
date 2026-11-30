/* ドメインワープ(大理石) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/domain-warp.glsl|.hlsl・houdini/domain-warp/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "off は丸いむらがぼんやり並ぶだけだが、on では同じ fBm が細く引き伸ばされ、渦を巻いて流れる筋になる。時間で漂わせると、筋が形を変えながら流れ、8 秒で元の模様に戻る。強く歪んだ所にだけ紫が薄く混ざる。",
  caution: "fBm を 7 回(q に 3・r に 3・最後に 1)取るので、ただの fBm の約 7 倍重い。ずらす強さを上げすぎると筋が細かく砕け、遠くでちらつく。漂いを時間でそのまま足すと模様が一方向へ流れ続け、ループの頭と尻がつながらない。",
  tips: [
    "式は f = fbm(p + k·r)、r = fbm3(p + k·q)、q = fbm3(p)。k は 1〜3 から試す(このデモは 2.0)",
    "3 成分の fBm は、同じ fBm を成分ごとにずらした座標で取れば作れる",
    "漂いは座標に円を描かせる(cos・sin × 半径)。1 周で元に戻るのでループがつながる",
    "色は f で地と筋を分け、r の大きさ(どれだけ歪んだか)で差し色を混ぜると、流れの芯が浮かぶ",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "ShaderMaterial に GLSL タブのソースをそのまま渡す。球と板に同じ素材を当て、模様は物体の座標で取っている。uPhase を 8 秒で 0 → 2π に回す。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。uWarpOn = 0 で、歪ませない fBm(漂いだけ)になる(比較の off)。",
      verified: true,
    },
    hlsl: { lang: "hlsl", notes: "dxc で vs_6_0 / ps_6_0 としてコンパイルを確認(警告もエラー扱い)。", verified: true },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置く(Size 4 × 4・Rows 121・Columns 121)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで scale・warp・drift・phase を出す。phase を 0 → 2π でキーを打つと模様が漂って戻る",
      ],
      notes: "hython(Houdini 22.0)で組んで cook し、VEX の noise() で同じ 2 段の式を書いたとき、隣の点との差の平均が fbm 0.009 → warp 0.023 と細かくなること、warp 0・drift 0 で fbm と一致すること、phase 2π で元に戻ることを確かめている(houdini/domain-warp/build.py)。ノイズの関数が違うので、模様そのものはシェーダーと同じにはならない。",
      verified: true,
    },
  },
};
export default notes;
