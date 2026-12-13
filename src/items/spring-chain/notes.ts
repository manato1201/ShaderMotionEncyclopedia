/* ばねの連鎖 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/spring-chain.glsl|.hlsl・houdini/spring-chain/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "左端のおもりが上がり切るころ、隣はまだ上がる途中、その隣はもっと遅れている。山と谷が右へ滑っていくのが波で、右へ行くほど振幅が 0.42 から 0.195 まで小さくなる。off に切り替えると左端だけが揺れ、伝わる感じが消える。",
  caution:
    "遅れが周期に対して大きすぎると、波ではなくばらばらの揺れに見える。ここでは遅れ 0.22 秒が周期 2 秒の約 1 割で、7 個の合計 1.32 秒が波の渡る時間になる。減衰を強くしすぎると右端が止まって見えるので、0.88^i 程度に留める。なお隣同士をばねでつないだ力の計算ではなく、位相の遅れと振幅の減衰の式で波らしく見せている。",
  tips: [
    "変位は 0.42·0.88^i·sin(2π(t/2 - i·0.22/2)) の 1 式だけ。i が増えるほど位相が遅れ、振幅が減る",
    "隣同士を線でつなぐと、山と谷の位置が読みやすくなり、波の形そのものが見える",
    "ばねは細い円柱を伸縮させて追随させる。おもりの上下に合わせて長さを変えるだけでよい",
    "周期 2 秒に対してループ 6 秒はちょうど 3 周期。頭と尻の絵が一致して循環する",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "変位は chainOffset(i, t, on) の式だけで決まる。off では先頭だけが同じ式で揺れ、残りは 0。createSpringChain がおもり・ばね・隣をつなぐ線を組み、update で式の値に置き直す。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "球を 7 個インスタンス描画し、gl_InstanceID から何番目かを知って頂点シェーダーで同じ変位式を計算する例。デモでは使っていないので、検証は最小の舞台でインスタンス描画し、時間を進めると絵が変わることを確かめている。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes:
        "GLSL 版と同じ計算を HLSL で書いたもの。SV_InstanceID で何番目かを受け取る。dxc(vs_6_0 / ps_6_0)でコンパイルを確認した(警告もエラー扱い)。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Line SOP で X 方向に 7 点を並べる(間隔 0.55)",
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、period・amplitude・delay・decay・restY をスペアパラメータで出す",
        "Box(0.28)を Copy to Points の左、ラングルを右の入力につなぐ(build.py と同じ)",
      ],
      notes:
        "hython(Houdini 22.0)で組んで cook し、build.py の確認を通した。build.py は各点の振幅が 0.42·0.88^i であること、i 番目の変位が先頭を i·0.22 秒遅らせて減衰させたものと一致すること、ループの頭と尻で変位が一致することを assert で確かめる作りになっている。",
      verified: true,
    },
  },
};
export default notes;
