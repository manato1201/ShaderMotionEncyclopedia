/* ビローノイズ(丸い雲のうねり) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/billow-noise.glsl|.hlsl・houdini/billow-noise/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "輪と球の表面に、明るい稜線が網目状に走り、その間に丸い暗い谷が並ぶ。off のふつうの fBm は山と谷が対等だが、on は 1 − |ノイズ| の折り返しで稜線が主役になる。",
  caution: "絶対値の折り返し点で微分が跳ぶので、法線に使うと明るい稜線に折れ目が出る。丸い雲の塊らしくするには、1 から引かず |ノイズ| の側を使う。",
  tips: ["このデモは 1 − |n| で、明るい稜線が出るリッジ寄りの形。逆に |n| だけだと丸い塊の連なる雲寄りの形になる", "段数は 4 段で十分。増やすと稜線の輪郭が毛羽立つ", "明るさの分布が偏るので、色の対応は smoothstep で寄せ直す"],
  methods: {
    three: {
      lang: "ts",
      notes: "ShaderMaterial に GLSL タブのソースをそのまま渡し、毎コマ uPhase に 0 → 2π を入れて模様を漂わせる(ループの頭と尻で同じ絵に戻る)。光と霧の uniform はデモの舞台と共有している。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。pattern() が値と差し色の強さを返し、uOn = 0 で比較用の patternOff() に切り替わる。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL と同じ計算で、霧だけ省略している。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Sphere を置き、Primitive Type を Polygon Mesh にする(Rows 96・Columns 128)",
        "Normal SOP をつなぎ、Add Normals to を Points にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで scale・phase を出す。phase に 0 → 2π のキーを打つと模様が漂って戻る",
      ],
      notes: "GLSL と同じ計算を点ごとに回し、f@value・f@accent と Cd に入れる。build.py は属性の有無、値の範囲、phase を進めると模様が動き 2π で戻ることを assert する。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
