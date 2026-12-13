// 付随する部分の動き(セカンダリ)を頂点シェーダーで動かす(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算。主役の箱だけを時間の式で動かす。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer Motion : register(b0)
{
    float4x4 WorldViewProj;
    float4x4 World;
    float    Time;    // 秒
    float    Loop;    // ループの長さ(秒)
    float2   _pad;
};

struct VSIn
{
    float3 pos    : POSITION;
    float3 normal : NORMAL;
};

struct VSOut
{
    float4 pos     : SV_Position;
    float3 normalW : TEXCOORD0;
    float  mask    : TEXCOORD1;
};




VSOut VSMain(VSIn v)
{
    float3 pos = v.pos;
    float mask = (abs(v.pos.x) < 0.31 && v.pos.y > 0.0 && v.pos.y < 1.61 && abs(v.pos.z) < 0.31) ? 1.0 : 0.0;
    float w = 6.2831853 / Loop; float top = pow(clamp(pos.y / 1.6, 0.0, 1.0), 2.0); pos.x += mask * (0.9 * sin(w * Time) + top * 0.30 * sin(w * (Time - 0.35)));
    VSOut o;
    o.pos = mul(WorldViewProj, float4(pos, 1.0));
    o.normalW = normalize(mul((float3x3)World, v.normal));
    o.mask = mask;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.4, 0.8, 0.5));
    float ndl = saturate(dot(normalize(i.normalW), L));
    float3 baseCol = lerp(float3(0.55, 0.57, 0.60), float3(1.0, 0.44, 0.38), i.mask);
    return float4(baseCol * (0.2 + 0.8 * ndl), 1.0);
}
