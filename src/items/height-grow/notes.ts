/* 高さで伸びて現れる — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/height-grow.glsl|.hlsl・houdini/height-grow/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では、柱・門の枠・箱が 0.35 秒ずつ遅れて床から伸び、伸びている間だけ上の端に光る帯と光る断面が乗る。伸びきると帯は上へ抜けて消える。off は形が最初から全部見えたまま、透けた状態から濃くなるだけで、どこから出てくるかが分からない。",
  caution: "discard で捨てるだけなので影の描画には切り口が入らない(このデモは影を落とさず、接地の影の丸で代えている)。断面は本物のふたではなく裏面を塗っているので、穴の開いた形や薄い板では、裏面のない所が抜けて見える。物の底が床と同じ高さだと、切り口から見える底の内側が床と重なってちらつく。",
  tips: [
    "しきい値は progress × (物の高さ + 帯の幅) まで進める。こうすると伸びきったときに帯が上の端から抜ける",
    "切り口から見える内側(裏面)を帯の色で塗ると、中身の詰まった光る断面に見える",
    "物が複数のメッシュでできているときは、しきい値の uniform を 1 つの物で共有する。書き換え 1 回で物全体の切り口が揃う",
    "伸びる順番は少しずつ遅らせると、どれが主役か・どこから組み上がるかが伝わる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "ShaderMaterial に GLSL タブのソースをそのまま渡す。小道具のメッシュごとに元の色で素材を作り直し、uCut などの uniform は物ごとに 1 つの { value } を共有している。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。uFade = 1 で、切らずに透明度で一様に出す(比較の off)。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "dxc で vs_6_0 / ps_6_0 としてコンパイルを確認(警告もエラー扱い)。裏面を描くので、ラスタライザーの裏面の間引きを切って使う。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Tube を置く(Primitive Type: Polygon・Radius 0.22・Height 2・Center Y 1・Rows 41・Columns 32)",
        "Attribute Wrangle をつなぎ、Run Over を Primitives にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで progress・band・height を出し、progress にキーを打つ",
        "Cd の帯は 1 を超える色なので、レンダーで発光に回すと光る",
      ],
      notes: "hython(Houdini 22.0)で組んで cook し、progress 0 / 0.5 / 1 で面が 0 / 一部 / 全部 になること、0.5 で残る面の上端が切り口(1.07)を越えないこと、edge > 0.5 の面が切り口の帯の中だけにあることを確かめている(houdini/height-grow/build.py)。",
      verified: true,
    },
  },
};
export default notes;
