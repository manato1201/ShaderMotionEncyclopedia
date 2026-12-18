/* 形にめり込まない粒子の押し戻し(SDF 衝突) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/sdf-collision-pushout.glsl|.hlsl・houdini/sdf-collision-pushout/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "粒が彫像の表面へ押し出されて滑る様子。押し戻された粒は色が変わる点も見る。",
  caution: "一度に大きく動くと形をすり抜けるため、移動量の制限や分割が必要になる。",
  tips: ["押し戻しと速度の処理を分ける", "薄い形でのすり抜けを検証する"],
  methods: {
    three: {
      lang: "ts",
      notes: "トーラスの距離場と数値勾配で、めり込んだ分だけ最短方向へ粒を押し戻す。off は素通りする。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "符号付き距離dとその勾配方向へ、めり込み量(max(0,余白-d))だけ押し戻すSDF衝突の芯。offは通り抜ける。uvを入力に芯の計算を行い、色と変位へ反映する。uOn=0が比較のoff。",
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
