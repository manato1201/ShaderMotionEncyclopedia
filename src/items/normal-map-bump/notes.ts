/* 法線マップ(凹凸の見せかけ) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/<id>.glsl|.hlsl・houdini/<id>/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  "lookFor": "目地の陰影が光の向きで動き、壁の輪郭は平らなままな点を見る。",
  "caution": "輪郭と影は平らなままなので、横から見ると見せかけだと分かる。深い凹凸や、縁で形が変わる物には、実際に形を作るか視差の手法が要る。",
  "tips": [
    "法線の傾けは接線と従法線の向きが要る。UV の向きと接線の向きをそろえる",
    "強さを上げすぎると、光の向きと合わない不自然な明暗になる。1 前後から試す",
    "模様の細かさは画面の画素より細かくしない。遠くでちらつく原因になる"
  ],
  "methods": {
    "three": {
      "lang": "ts",
      "notes": "ShaderMaterial に GLSL タブのソースをそのまま渡す最小形。模様は手続きで作り、法線の傾けは解析的な勾配で計算する。uOn で平らな面と切り替える。デモ本体はレンガの法線マップを MeshStandardMaterial の normalScale で切り替える。",
      "verified": true
    },
    "glsl": {
      "lang": "glsl",
      "notes": "高さの模様の勾配から法線を傾ける最小形のソース。デモ本体のレンガ壁とは別の面で同じ考え方を示す。",
      "verified": true
    },
    "hlsl": {
      "lang": "hlsl",
      "notes": "GLSL と同じ計算を定数バッファで書いた(霧は省略)。接線は面の向きから作る模式計算である。dxc(vs_6_0 / ps_6_0)でコンパイルを確認した(警告もエラー扱い)。",
      "verified": true
    },
    "houdini": {
      "lang": "vex",
      "steps": [
        "Geometry の中に Grid を置く(Size 1×1・Rows 24・Columns 24)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで on を出し、N が場所ごとに傾くことを見る"
      ],
      "notes": "格子の点ごとに模様の勾配から法線を傾け、Cd に陰影を入れる。on=1 で法線の向きにばらつきが出ることを build.py で確かめる作りにしてある。hython(Houdini 22.0)で組んで cook し、build.py の確認を通した。",
      "verified": true
    }
  }
};
export default notes;
