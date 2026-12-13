/* 膨らみの変形 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/vertex-bulge.glsl|.hlsl・houdini/vertex-bulge/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "膨らみの中心が球のまわりを回り、頂点が法線の向きへ滑らかに持ち上がる。境目に折れ目が出ない。",
  caution: "押し出した後の法線を直さないと、陰影が元の形のままになる。強い変形では法線の再計算か、解析的な補正が要る。",
  tips: [
    "重みは exp(−d²/2σ²) のガウス型にすると、中心から離れるほど滑らかに 0 へ近づく",
    "押し出しは法線方向に限ると、面に沿った膨らみになる（球では中心からの放射方向と一致する）",
    "頂点の密度が足りないと膨らみが角ばる。分割を増やすか重みを広げる",
  ],
  methods: {
    three: { lang: "ts", notes: "ShaderMaterial に GLSL タブのソースをそのまま渡し、uTime と uOn を動かす。変形は頂点シェーダーで行う。", verified: true },
    glsl: { lang: "glsl", notes: "デモが実際に使っているソース。on のとき膨らみの中心が時間で回り、時間を進めると絵が変わる。", verified: true },
    hlsl: { lang: "hlsl", notes: "霧の計算を除き、GLSL と同じ計算を定数バッファで書いた。dxc(vs_6_0 / ps_6_0)でコンパイルを確認した(警告もエラー扱い)。", verified: true },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Sphere を置き、Primitive Type を Polygon Mesh にする(Rows 48・Columns 64)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで amount・sigma を出す",
        "bulge 属性で押し出し量を確認し、中心の向きを変えて膨らみを移す",
      ],
      notes: "hython(Houdini 22.0)で組んで cook し、build.py の確認を通した。build.py は cook して bulge 属性と位置の変化を確かめる形にしてある。",
      verified: true,
    },
  },
};
export default notes;
