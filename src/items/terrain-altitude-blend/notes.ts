/* 地形の高度ブレンド — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/terrain-altitude-blend.glsl|.hlsl・houdini/terrain-altitude-blend/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "湖の砂浜から草原、濃い森、岩の帯を経て、頂上だけ雪で白くなる。帯の境目はノイズで波打って等高線に見えず、急な岩壁では雪が途切れる。off では砂浜の上は頂上まで同じ草色で、山の高さが読み取りにくい。",
  caution:
    "高さだけで塗ると、雪線より上の急な岩壁にも雪が付く不自然さが出る。雪は斜面マスクと掛けて急斜面を避けること。境界の揺らぎは高さに足す形にすると、帯全体が一緒に波打って自然になる。雪線を動かすアニメーションは季節の移り変わりに使えるが、揺らぎが小さいと等高線がそのまま上下して見える。",
  tips: [
    "帯は smoothstep(境目-幅, 境目+幅, 高さ+ノイズの揺らぎ) の重ね合わせで作る",
    "雪マスクには斜面の条件(緩い所だけ)を掛ける。斜面ブレンドと組み合わせるのが定石",
    "森の帯は色だけでなく粒の細かさ(樹冠のざらつき)でも区別すると読める",
    "雪線の uniform を時間で動かすと季節変化になる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "山は JS の高さ関数で変形し、GLSL タブのシェーダーがワールド y で帯を塗る。uSnowline を動かすと雪線が上下する。湖・松・雪粒は舞台側。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "デモが実際に使うソース。帯は smoothstep の重ね合わせ、境界は fbm の揺らぎ、雪は斜面マスクとの積。雪面には視線依存のきらめきを足す。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes:
        "GLSL 版と同じ帯の重ね合わせを定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。 dxc(SM6.0、警告エラー扱い)でコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 9 × 9、Rows 70・Columns 90 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・effect_on・snowline・wobble を出す",
        "Cd を発光に回すと、中心の山を高さで塗り分けた帯が見える",
      ],
      notes:
        "グリッドの各点で円すい状の山の高さを計算し、帯の色 Cd と雪マスク snow を書く。effect_on を 0 にすると砂浜の上は頂上まで草色になる。hython 22.0.506 で build.py を実行して確認済み。",
      verified: true,
    },
  },
};
export default notes;
