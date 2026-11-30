// 輪郭線(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: 色・深度・法線の 3 枚を受け取り、上下左右の隣との深度の差(比)と法線の差で線を引く画面効果。
// 画面いっぱいの三角形を描く頂点シェーダー(頂点バッファなし・SV_VertexID だけ)と、ピクセルシェーダーの組。
// 深度は DirectX の 0..1(near = 0)を距離に直す。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PostParams : register(b0)
{
    float2 Texel;           // 1 画素の大きさ
    float  Near;
    float  Far;
    float  LineWidth;       // 隣を見る距離(画素)
    float  DepthThreshold;  // 深度の差の比のしきい値
    float  NormalThreshold; // 法線の差(1 − cos)のしきい値
    float  _pad0;
    float3 InkColor;
    float  _pad1;
};

Texture2D    ColorTex  : register(t0);
Texture2D    DepthTex  : register(t1);
Texture2D    NormalTex : register(t2);   // 視点空間の法線 × 0.5 + 0.5
SamplerState PointClamp : register(s0);

struct VSOut
{
    float4 pos : SV_Position;
    float2 uv  : TEXCOORD0;
};

// 画面を覆う大きな三角形(頂点 3 つ)
VSOut VSMain(uint id : SV_VertexID)
{
    VSOut o;
    float2 uv = float2((id << 1) & 2, id & 2);
    o.uv = uv;
    o.pos = float4(uv * float2(2.0, -2.0) + float2(-1.0, 1.0), 0.0, 1.0);
    return o;
}

float ViewDistance(float d)
{
    return Near * Far / (Far - d * (Far - Near));   // DirectX の深度(0..1)→ 距離
}

float DepthAt(float2 uv) { return ViewDistance(DepthTex.SampleLevel(PointClamp, uv, 0).r); }
float3 NormalAt(float2 uv) { return normalize(NormalTex.SampleLevel(PointClamp, uv, 0).rgb * 2.0 - 1.0); }

float4 PSMain(VSOut i) : SV_Target
{
    float3 col = ColorTex.SampleLevel(PointClamp, i.uv, 0).rgb;
    float2 o = Texel * LineWidth;
    float dc = DepthAt(i.uv);
    float3 nc = NormalAt(i.uv);
    float2 offs[4] = { float2(o.x, 0.0), float2(-o.x, 0.0), float2(0.0, o.y), float2(0.0, -o.y) };
    float dEdge = 0.0;
    float nEdge = 0.0;
    [unroll]
    for (int k = 0; k < 4; k++)
    {
        float2 uv = i.uv + offs[k];
        dEdge = max(dEdge, abs(DepthAt(uv) - dc) / dc);
        nEdge = max(nEdge, 1.0 - dot(nc, NormalAt(uv)));
    }
    float edge = max(smoothstep(DepthThreshold, DepthThreshold * 1.6, dEdge),
                     smoothstep(NormalThreshold, NormalThreshold * 1.4, nEdge));
    return float4(lerp(col, InkColor, edge), 1.0);
}
