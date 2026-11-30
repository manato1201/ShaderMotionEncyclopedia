/* 異方性の鏡面(髪・ヘアライン) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/aniso-highlight.glsl|.hlsl・houdini/aniso-highlight/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では、光が円盤の中心を通る細い帯になり、円盤が傾くと帯が中心を軸に回る。円盤の向きが光とカメラの間に近づくコマでは、帯が広がって円盤全体が明るくなる。off(同じ指数の N·H)では平らな面はどのコマでもほとんど光らず、縁の丸みにかすかな光が出るだけ。",
  caution: "筋の向き(接線)がないと計算できない。ここでは円周の向きを式で作っているが、ふつうのメッシュでは UV から作った接線が要り、UV の継ぎ目で帯が折れる。T·H だけでは面の裏側まで光るので、N·L などで光の当たらない側を必ず落とす。",
  tips: [
    "丸いハイライトとの違いは「N と比べるか、T と比べるか」だけ。指数は同じ値から始めると見比べやすい",
    "筋の向きを法線の側へ少しずらす(T + N × shift)と帯の位置が動く。髪では 2 本の帯をずらして重ねると、色の違うハイライトが 2 段になる",
    "指数を上げるほど帯は細くなる。この円盤は 150 で、帯の幅はおよそ ±15°",
    "磨きの筋の細かいむら(半径ごとの明暗)を色と鏡面の両方に掛けると、金属らしいヘアラインになる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "ShaderMaterial に GLSL タブのソースをそのまま渡す。円盤は断面を Y 軸まわりに回した形(LatheGeometry)なので、シェーダーの中の円周の向きがそのまま磨きの筋になる。中心の軸だけは鏡面の標準の素材。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。uAnisoOn で T·H(on)と N·H(off)を切り替える。光と霧の uniform は舞台と共有している。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "dxc で vs_6_0 / ps_6_0 としてコンパイルを確認(警告もエラー扱い)。接線を頂点の属性で受け取るなら、VSIn に TANGENT を足して円周の式と入れ替える。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置く(Size 2 × 2・Rows 81・Columns 81。ZX 面)。円盤の代わりに、中心から半径 1 の内側を見る",
        "Normal SOP をつなぎ、Add Normals to を Points にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで cam_pos・light_dir・shininess・aniso を出す(aniso は 1 で異方性、0 で丸いハイライト)",
      ],
      notes: "hython(Houdini 22.0)で組んで cook し、光を斜め 45° 上・カメラを真上に置いたとき、spec > 0.5 の点が中心を通る X 軸の帯(±14.5° の範囲・端から端まで)に並ぶこと、aniso = 0 では平らな格子の点が 1 つも光らないことを確かめている(houdini/aniso-highlight/build.py)。",
      verified: true,
    },
  },
};
export default notes;
