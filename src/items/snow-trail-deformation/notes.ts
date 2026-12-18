/* 雪の足跡と轍(変形) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/snow-trail-deformation.glsl|.hlsl・houdini/snow-trail-deformation/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "ランタンを載せたソリが進むにつれて、2 本の轍と脇の足跡が雪に沈んで現れ、凹みは青い影で読める。雪面はきらめく。off ではソリが通っても跡が残らない。",
  caution:
    "変形は頂点密度が要る。足跡の大きさに対して分割が粗いと形が潰れる。深さと順序を別チャンネルに描くと、進度で跡を現せる。法線は高さの勾配から作り直さないと、凹みが陰影に出ない。",
  tips: [
    "深さと出現順序をテクスチャの別チャンネルに描く",
    "頂点を沈め、法線は高さ勾配から再計算する",
    "凹みは青みのある影色にすると雪らしく読める",
    "きらめきは視線で変わる粒のハッシュで足す",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "雪面は 220×154 分割の板。跡テクスチャ(R=深さ、G=順序)を頂点シェーダーで読み、ソリの進度 uProgress で跡を現す。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "デモが実際に使うソース。頂点で沈めて法線を勾配から作り直し、凹みを青い影にし、きらめきを足す。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes:
        "跡の沈みと雪の色を定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。跡は手続きの楕円で代用する。 dxc(SM6.0、警告エラー扱い)でコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 9 × 7、Rows 70・Columns 90 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・effect_on・depth・sparkle を出し、time にキーを打つ",
        "P.y を trail の深さで下げると、跡の変形になる",
      ],
      notes:
        "グリッドを雪面とみなし、轍と足跡の深さ trail と雪の色 Cd を書く。進度は time から作る。hython 22.0.506 で build.py を実行して確認済み。",
      verified: true,
    },
  },
};
export default notes;
