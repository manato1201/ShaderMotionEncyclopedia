/* ヒットストップ(一瞬の時間停止) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/hit-stop-freeze-impact.glsl|.hlsl・houdini/hit-stop-freeze-impact/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "止まる瞬間が衝撃の位置と合っている所を見る。再開直後の速さとの対比も確認する。",
  caution: "止める時間が長いと操作の反応が悪く感じられる。頻繁に使うと流れが途切れる。",
  tips: ["停止は短く保つ", "強い衝撃にだけ使う"],
  methods: {
    three: {
      lang: "ts",
      notes: "接触時刻の直後だけ素材時刻を止める時間写像で球と衝撃の輪を動かす最小実装。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "接触時刻の直後だけ素材時刻の進みを止める時間写像(ヒットストップ)の芯。凍結区間では姿勢が同じ値に張り付く。uvを入力に芯の計算を行い、色と変位へ反映する。uOn=0が比較のoff。",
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
