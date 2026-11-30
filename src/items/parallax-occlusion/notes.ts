/* 視差遮蔽(へこみの奥行き) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/parallax-occlusion.glsl|.hlsl・houdini/parallax-occlusion/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "カメラが回り込むと、on では手前の石が奥の目地を隠し、石の側面が見える。off は陰影だけが付いた平らな絵で、石の形が視点で変わらない。台の縁(板の輪郭)はどちらもまっすぐのままで、凹凸は板の内側だけに描かれている。",
  caution: "輪郭は平らな板のままなので、真横に近い角度では嘘が見える(縁から石がはみ出さない)。段の数 × 高さの図を引く回数が画素ごとに掛かるので、画面を大きく占める面では重い。浅い角度ほど段が足りなくなり、段の数が少ないと石が層状に割れて見える。",
  tips: [
    "深さは uv の単位に直してから使う(深さ ÷ 板の一辺)。直さないと板の大きさで凹凸の強さが変わる",
    "見つけた段とひとつ前の段の間を直線で補間すると、少ない段でも段差が目立たない(Houdini の確かめでは 32 段で誤差の中央値 0.2 mm、4 段で 4.7 mm)",
    "接線は uv の向きから作る。板を寝かせるときはメッシュを回し、ジオメトリを回さない(物体の軸と uv の向きがずれる)",
    "1 段で進む量は 視線の横の成分 ÷ 縦の成分 に比例する。見下ろすほどずれは小さく、浅い角度ほど大きい(縦の成分は 0.08 で下限を切って、真横で発散しないようにしている)",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "ShaderMaterial に GLSL タブのソースをそのまま渡す。板は PlaneGeometry をメッシュの回転で寝かせ、物体の +X / +Y をそのまま接線・従法線に使う。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。高さの図は石畳の式で作り、テクスチャを読まない。uPomOn = 0 では uv をずらさず、同じ高さの図から作った法線だけで照らす。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "dxc で vs_6_0 / ps_6_0 としてコンパイルを確認(警告もエラー扱い)。接線と従法線は頂点の属性(TANGENT・BINORMAL)で受け取る。段のループの中で勾配を使う Sample を呼ぶと警告になるので、テクスチャにするなら SampleLevel を使う。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置く(Size 2 × 2・Rows 241・Columns 241。ZX 面)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで size・depth・scale・steps・view_dir を出す(view_dir はカメラへ向かう向き)",
        "点は高さの図どおりに掘り下がり(正解の形)、v@pom に視差遮蔽で見つけた当たりの位置が入る",
      ],
      notes: "hython(Houdini 22.0)で組んで cook し、掘り下げた形へ hou.Geometry.intersect で同じ視線を撃った位置と v@pom を 560 点で比べている。深さ 0.12・仰角 約 30° で、誤差の中央値は 32 段 0.2 mm・4 段 4.7 mm、ずらさない場合は 58 mm(houdini/parallax-occlusion/build.py)。",
      verified: true,
    },
  },
};
export default notes;
