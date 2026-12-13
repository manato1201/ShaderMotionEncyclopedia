/* 放射ワイプ(角度で扇形に開く) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/radial-wipe-mask.glsl|.hlsl・houdini/radial-wipe-mask/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "真上から時計回りに扇が広がり、光る境界線が半径方向にまっすぐ伸びる。中心に近い所ほど境界の移動が遅く見えるのが角度マスクの特徴。",
  caution: "中心の一点では角度が定まらないので、中心に小さな穴や乱れが出ることがある。中心に飾りを置くか、半径の小さい所は先に開けて隠すとよい。",
  tips: ["開始角は真上(90°)にすると時計の読み方と合って迷わない", "円盤の表面に放射状の濃淡を入れると、開いた範囲が一目で分かる", "外周に静止した枠を置くと、欠けた扇の形が読み取りやすい"],
  methods: {
    three: {
      lang: "ts",
      notes: "ShaderMaterial に GLSL タブのソースをそのまま渡す。uProgress を時間で動かすだけでループし、光と霧の uniform はデモの舞台と共有している。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。`//== vertex ==` と `//== fragment ==` の見出しで 2 段に分けて渡す。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL と同じ計算(霧は除く)。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Sphere を置き、Primitive Type を Polygon Mesh にする(Rows 48・Columns 64)",
        "Attribute Wrangle をつなぎ、Run Over を Primitives にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで progress・start_angle・edge_width を出し、progress にキーを打つ",
        "Cd の縁は 1 を超える色なので、レンダーで発光(エミッション)に回すと光る",
      ],
      notes: "面単位の出現順として同じ field を計算する。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
