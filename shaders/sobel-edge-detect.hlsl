// ソーベル輪郭検出(HLSL / Shader Model 6.0。画面効果のピクセルシェーダー)
// GLSL 版と同じ計算。受け取る絵は線形の HDR。全画面の三角形(SV_VertexID から作る)で描く想定。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

Texture2D    SceneTex    : register(t0);
SamplerState LinearClamp : register(s0);

cbuffer PostParams : register(b0)
{
    float2 Res;
    float Gain;
    float BaseMix;
    float EffectOn;
    float3 _pad0;
};

struct VSOut
{
    float4 pos : SV_Position;
    float2 uv  : TEXCOORD0;
};

VSOut VSMain(uint id : SV_VertexID)
{
    VSOut o;
    float2 uv = float2((id << 1) & 2, id & 2);
    o.pos = float4(uv * float2(2.0, -2.0) + float2(-1.0, 1.0), 0.0, 1.0);
    o.uv = uv;
    return o;
}

float3 AcesCurve(float3 x)
{
    return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}
float3 ToDisplay(float3 c)
{
    return pow(AcesCurve(max(c, 0.0) * 1.0), 1.0 / 2.2);
}
float3 FromDisplay(float3 s)
{
    float3 z = pow(clamp(s, 0.0, 1.0), 2.2);
    float3 a = 2.51 - 2.43 * z;
    float3 b = 0.03 - 0.59 * z;
    return ((-b + sqrt(max(b * b + 0.56 * a * z, 0.0))) / (2.0 * a)) / 1.0;
}
float Luma(float3 c) { return dot(c, float3(0.2126, 0.7152, 0.0722)); }

float DisplayLuma(float2 uv)
{
    return Luma(ToDisplay(SceneTex.SampleLevel(LinearClamp, uv, 0).rgb));
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 c = SceneTex.SampleLevel(LinearClamp, i.uv, 0).rgb;
    if (EffectOn > 0.5)
    {
        float2 px = 1.0 / Res;
        float tl = DisplayLuma(i.uv + float2(-px.x, px.y));
        float tc = DisplayLuma(i.uv + float2(0.0, px.y));
        float tr = DisplayLuma(i.uv + float2(px.x, px.y));
        float ml = DisplayLuma(i.uv + float2(-px.x, 0.0));
        float mr = DisplayLuma(i.uv + float2(px.x, 0.0));
        float bl = DisplayLuma(i.uv + float2(-px.x, -px.y));
        float bc = DisplayLuma(i.uv + float2(0.0, -px.y));
        float br = DisplayLuma(i.uv + float2(px.x, -px.y));
        float gx = (tr + 2.0 * mr + br) - (tl + 2.0 * ml + bl);
        float gy = (tl + 2.0 * tc + tr) - (bl + 2.0 * bc + br);
        float edge = clamp(sqrt(gx * gx + gy * gy) * Gain, 0.0, 1.0);
        float3 s = clamp(ToDisplay(c) * BaseMix + edge, 0.0, 1.0);
        c = FromDisplay(s);
    }
    return float4(c, 1.0);
}
