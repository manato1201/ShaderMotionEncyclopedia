/* 川の流れ — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/river-flow.glsl|.hlsl・houdini/river-flow/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "白い筋と泡が左から右へ絶えず運ばれ、岩の周りでは泡が濃くなって渦を巻く。岸に近いほど水は浅く明るく、中央は深い色をしている。比較を切ると筋も泡も止まり、ただの色の板になる。",
  caution: "流れの向きを板の座標で決めているので、曲がった川では筋が岸を横切ってしまう。曲流ではフローマップで向きを場所ごとに与える。筋の周波数を上げすぎると遠景でちらつく。",
  tips: [
    "ノイズ座標を流れ方向にだけ圧縮すると、筋が流れに沿って長く伸びる",
    "泡は岸際と岩の距離から作ると、流れに理由のある場所だけ白くなる",
    "時間係数を整数周期にすると 6 秒で筋の位置が戻り、継ぎ目なく回る",
    "深さの色は岸からの距離で引くと、流れとは別に調整できる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "PlaneGeometry(4.6 × 1.7)を水平に置いて ShaderMaterial を貼り、uTime を進める。比較の off は uOn を 0 にして流れを止める。光と霧の uniform はデモの舞台と共有している。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使うソース。`//== vertex ==` と `//== fragment ==` の見出しで 2 段に分けて渡す。筋は流れ方向に圧縮した fbm、泡は岸際と岩からの距離で出す。",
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
        "「スペアパラメータを作る」ボタンで time・loop_seconds・on・foam を出す",
        "できた 24×14 点に Cd・alpha が付くので、Copy to Points で小さな板を写すと川面になる",
      ],
      notes: "build.py は Add → Attribute Wrangle(Detail)を組んで cook し、点の数・time 0 と 6 で色が一致すること・on 0 で絵が変わることを確かめる作りになっている。",
      verified: true,
    },
  },
};
export default notes;
