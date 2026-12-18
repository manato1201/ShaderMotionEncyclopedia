/* オプティカルフロー補間(中間フレーム生成) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/frame-interpolation-optical-flow.glsl|.hlsl・houdini/frame-interpolation-optical-flow/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "脚の振りと体の進み方を見る。onでは半透明の中間像を伴って連続的に進み、offでは同じ姿勢のまま止まってから次へ跳ぶ。",
  caution: "遮蔽の前後では推定が外れて歪む。速い動きや回転、細い物は苦手である。",
  tips: ["中間像の薄さで補間の自信度を表す手もある", "元のフレームと補間フレームを交互に出すと効果が分かる"],
  methods: {
    three: {
      lang: "ts",
      notes: "走る人物の時刻を、offでは8fpsに量子化し、onでは連続時刻で描いて直前(1/24s・2/24s前)の半透明の像を2体重ねる。オプティカルフローの推定自体は行っていない。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "推定した動きベクトル(flow)で前後フレームを中間時刻へワープして混ぜるオプティカルフロー補間の芯。offは近いフレームをそのまま出す零次ホールド。uvを入力に芯の計算を行い、色と変位へ反映する。uOn=0が比較のoff。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。dxcでコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 4 × 2.25、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "スペアパラメータ time・loop・on・amount を出し、time にキーを打つ",
        "Cd が色、value が芯の量になる。on を 0 にすると比較の off になる",
      ],
      notes: "グリッドの各点をuvとして同じ芯の計算を評価し、Cdに色、valueに芯の量、変位を点位置へ書く。on=0が比較のoff。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
