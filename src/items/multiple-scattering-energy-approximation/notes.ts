/* 雲の影側が真っ暗にならない多重散乱 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/multiple-scattering-energy-approximation.glsl|.hlsl・houdini/multiple-scattering-energy-approximation/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "厚い部分と太陽と反対側の明るさを見る。on では散乱 3 オクターブの回り込みで内側が明るみ、off では単一散乱だけで影側が黒く潰れる。",
  caution: "近似の係数は媒質のアルベドや厚みに依存し、万能ではない。エネルギーの保存を破ると明るくなり過ぎる。",
  tips: ["アルベドで持ち上げ量を決める", "立体感とのバランスを見る"],
  methods: {
    three: {
      lang: "ts",
      notes: "kit/clouds の体積雲に、散乱次数ごとに減衰を緩めて位相を等方へ寄せるオクターブ近似を足すかどうかを切り替える。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "散乱次数ごとに減衰を緩めて足す多重散乱のエネルギー近似の芯。次数が上がるほど光が回り込み、影側が持ち上がる。uvを入力に芯の計算を行い、色と変位へ反映する。uOn=0が比較のoff。",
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
