/* 地形の斜面ブレンド — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/terrain-slope-blend.glsl|.hlsl・houdini/terrain-slope-blend/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "山の緩い面は草の緑、切り立った崖だけが縞模様の岩肌になり、境目には崩れた土砂(スクリー)の薄茶色が挟まる。off にすると崖まで緑に染まり、山が苔の塊のように見える。",
  caution:
    "斜面は法線の y 成分(1 - normal.y)で測るので、地形の解像度が低いとマスクが面ごとに階段状になる。境界を smoothstep の幅だけで作ると等高線のような直線になるため、ノイズでしきい値を揺らすこと。岩の縞はワールド y で引くと地層らしくなるが、急斜面以外にも出ないようマスクの内側に閉じ込める。",
  tips: [
    "slope = 1 - normal.y を smoothstep(しきい値-幅, しきい値+幅) に通すのが基本形",
    "しきい値に fbm ノイズを足すと境界が自然に崩れる。足す量は breakup で調整する",
    "境界の真ん中(mask が 0.5 付近)にスクリー色を挟むと、崩れた土砂の帯が読める",
    "岩は地層の縞(ワールド y の sin)と粒のノイズの 2 段で質感を作る",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "地形は JS 側で高さ関数から変形し法線を再計算する。GLSL タブのシェーダーを貼り、uSlope・uBreakup をラボで動かせる。松の配置も同じ斜面判定(slopeAt)で緩い所だけに置いている。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "デモが実際に使うソース。slope = 1 - normal.y の smoothstep に fbm の揺らぎを足して岩マスクを作り、草・岩・スクリーの 3 色を混ぜる。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes:
        "GLSL 版と同じ計算を定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。法線はワールド空間で渡す前提。 dxc(SM6.0、警告エラー扱い)でコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 9 × 7、Rows 70・Columns 90 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・effect_on・slope_thr・breakup を出す",
        "Cd を発光に回すと、急な所だけ岩色になる塗り分けが見える",
      ],
      notes:
        "グリッドの各点で fbm の高さの勾配から斜面を近似し、岩マスク rock と色 Cd を書く。effect_on を 0 にすると全面が草色になる。hython 22.0.506 で build.py を実行して確認済み。",
      verified: true,
    },
  },
};
export default notes;
