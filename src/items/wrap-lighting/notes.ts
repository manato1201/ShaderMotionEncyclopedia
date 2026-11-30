/* 回り込む光(ラップ照明) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/wrap-lighting.glsl|.hlsl・houdini/wrap-lighting/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "球と布の、光と影の境目を見る。off では境目の向こうが急に暗く落ちるが、on では境目が影の側へ寄り、明るさがなだらかに沈んでいく。回り込んだ帯だけが少し暖かい色になり、布のひだの陰の縁がほんのり明るく透けて見える。光の正面の明るさは on と off で変わらない。",
  caution: "影の側まで明るくなるので、w を大きくしすぎると立体感が抜けて平たく見える。この式は明るさの合計を保たない(全体が少し明るくなる)ので、物理ベースの素材と並べるときは強さを控えるか、(1 + w)² で割る形にする。シャドウマップの影の中では N·L が正でも光が来ないため、影の縁と回り込みの縁がずれることがある。",
  tips: [
    "w は 0.3〜0.6 くらいが使いやすい。1 にすると真横から裏の半分まで光が回る",
    "回り込んだ分(ふつうの拡散との差)だけに色を混ぜると、明るい側の色を変えずに透け感だけを足せる",
    "肌なら赤み、紙や布なら暖かい黄みを少し。彩度を上げすぎると色の帯に見える",
    "トゥーンの段と組み合わせるときは、丸める前の N·L をこの式で回り込ませてから段にする",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "ShaderMaterial に GLSL タブのソースをそのまま渡す。布は平らな格子の点を台の縁で曲げて垂らした自作の形で、両面を描く(裏は法線を反転)。光と霧の uniform はデモの舞台と共有している。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。uWrapOn で「ふつうの拡散」と「回り込む光」を切り替えて比較に使っている。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "dxc で vs_6_0 / ps_6_0 としてコンパイルを確認(警告もエラー扱い)。両面を描くので SV_IsFrontFace で裏の法線を反転している。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Sphere を置き、Primitive Type を Polygon Mesh にする(Rows 64・Columns 96)",
        "Normal SOP をつなぎ、Add Normals to を Points にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで light_dir・wrap・scatter を出す。Cd を見比べると境目が影の側へ寄るのが分かる",
      ],
      notes: "hython(Houdini 22.0)で組んで cook し、光の正面の点で lambert と wrap がどちらも 1、N·L = 0 の点で wrap が w/(1+w)、光の届く点(wrap > 0)が lambert より増えること、N·L < −w の点は 0 のままで、wrap 0 ではふつうの拡散と一致することを確かめている(houdini/wrap-lighting/build.py)。",
      verified: true,
    },
  },
};
export default notes;
