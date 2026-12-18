/* フィリップススペクトルのFFT海洋 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/phillips-spectrum-fft-ocean.glsl|.hlsl・houdini/phillips-spectrum-fft-ocean/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "大小の波が重なって沖の海らしく見えるかを見る。デモは方向を黄金角で散らした24成分の正弦波合成で、Phillipsスペクトルの式や逆FFT、タイルの繰り返しは実装していない。",
  caution: "実制作のFFT海洋では周期境界のためタイルの繰り返しが目立ちやすい。砕波や泡は別途生成が要る。",
  tips: ["風向で波の偏りを作る", "タイル繰り返しを隠す"],
  methods: {
    three: {
      lang: "ts",
      notes: "Phillipsスペクトルで決めた振幅の成分を重ねて波面頂点を動かす海洋の最小実装(offは1成分)。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "PhillipsスペクトルP(k)で波数成分の振幅を決め、逆変換の和で波面を作るFFT海洋の芯。成分ごとの振幅が風速・風向で決まる。uvを入力に芯の計算を行い、色と変位へ反映する。uOn=0が比較のoff。",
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
