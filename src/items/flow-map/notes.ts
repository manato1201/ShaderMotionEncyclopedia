/* フローマップ(水面の流れ) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/flow-map.glsl|.hlsl・houdini/flow-map/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "水面の細かいさざなみが、台座の周りをぐるりと回りながら外へ流れていく。台座のすぐそばと水盤の縁では流れが弱まり、模様がほとんど動かない。off では水面全体が同じ向きへ平行に滑るだけで、台座を避けない。ラボの「流れの図を見る」を上げると、使っている流れの向きの図(赤 = x、緑 = y)がそのまま見える。",
  caution: "1 周期のずらす量が大きいと、層が戻る瞬間の前後で模様が伸びて見え、周期ごとに脈打つ感じが出る。流れの図の解像度が低いと、向きが急に変わる所で模様がにじむ。模様を 2 回引くので読み込みは 2 倍。位相の周期はループ秒数を割り切る値にしないと、繰り返しの継ぎ目で模様が跳ぶ。",
  tips: [
    "2 つ目の層は模様の座標を 0.5 ずらして引く。同じ所を引くと、2 層の切り替わりで同じ模様が重なって見える",
    "層の重みは 1 − |1 − 2 × 位相|。位相 0(座標が元に戻る瞬間)で 0、位相 0.5 で 1 になる",
    "流れの図は、台座のような障害物の周りで向きを接線に寄せ、近くでは弱めると、水が物を避けて回り込んで見える",
    "流れの強さで模様の濃さや泡の量も変えると、速い所と淀んだ所の違いが読める",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "ShaderMaterial に GLSL タブのソースをそのまま渡し、毎コマ uTime に秒を入れる。流れの図(64 × 64)は flowAt の式から、水面の模様(128 × 128、繰り返し)は周期のある値ノイズから、どちらも DataTexture として計算で作る。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。uFlowOn = 0 で比較用の「一方向のスクロール」(ループで模様 1 枚ぶん)になる。模様の傾きから法線を作り、鏡面とフレネルで水らしく見せている。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "dxc で vs_6_0 / ps_6_0 としてコンパイルを確認(警告もエラー扱い)。流れの図は Clamp、模様は Wrap のサンプラーで引く。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を ZX Plane、Size を 4.4 × 4.4、Rows 65・Columns 65 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで cycle・strength・tiling・radius を出す。Cd が流れの図の色になる",
        "再生すると @Time で phase0・phase1・w0・w1 と uv0・uv1 が変わる。uv0・uv1 で模様のテクスチャを引き、w0・w1 で混ぜる",
      ],
      notes: "hython(Houdini 22.0)で組んで cook し、流れの長さが 1 以下で台座の中(r < 0.6)は 0、r ≈ 1.3 の輪の上で接線の向きの成分が半径の向きより強い(回る流れ)こと、4 つの時刻で w0 + w1 = 1、時刻 0 で w0 = 0・phase1 = 0.5 になることを確かめている(houdini/flow-map/build.py)。",
      verified: true,
    },
  },
};
export default notes;
