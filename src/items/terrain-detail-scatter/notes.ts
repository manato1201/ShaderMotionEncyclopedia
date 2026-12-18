/* 地形ディテールの自動配置(PCG) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/terrain-detail-scatter.glsl|.hlsl・houdini/terrain-detail-scatter/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "on では花は湿った窪地に群れ、岩は斜面の強い所に集まり、道の上には何も置かれない。off では同じ数が一様に散らかり、道の真ん中に岩や花が立って歩けない景色になる。",
  caution:
    "完全なランダム配置は重なりと空白が目立つ。このデモは一様乱数の候補をルールで棄却する方式で、重なりは完全には防げない。格子+ジッターにすると密度は均一になる。マスクは積で合成する(斜面 OK × 湿り気 OK × 道でない)。配置を変えたら地面の色(湿った土の濃さ)も同じマスクで合わせると、置いた理由が絵に残る。",
  tips: [
    "候補点は乱数で撒いてルールで棄却するのがこのデモ。格子+ジッターにすると密度が均一になる",
    "種類ごとにルールを分ける(岩は急斜面、花は湿地、道は空ける)",
    "地面シェーダーにも同じ湿り気マスクを使い、色と配置を一致させる",
    "密度はマスクのしきい値で調整し、個数は乱数の種で固定する",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "配置ルールはデモ側の ruleSpots が担い、地面は GLSL タブのシェーダーで、湿り気と道の位置を共有して色に使う(配置の判定式と完全には一致しない)。比較ではルール版とランダム版のインスタンス群を切り替える。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "地面のシェーダー。湿り気・斜面・道の 3 マスクで色を決め、配置の理由が絵に残るようにする。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes:
        "地面のマスク計算を定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。 dxc(SM6.0、警告エラー扱い)でコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 9 × 7、Rows 70・Columns 90 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・effect_on・moisture・path_width を出す",
        "density を Scatter の密度や Copy to Points の間引きに使うと、ルール配置になる",
      ],
      notes:
        "各点で湿り気・斜面・道のマスクの積 density と地面色 Cd を書く。effect_on を 0 にすると density は 0 になる。hython 22.0.506 で build.py を実行して確認済み。",
      verified: true,
    },
  },
};
export default notes;
