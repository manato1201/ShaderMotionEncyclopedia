// 予備動作と伸縮(ためて跳ぶ)を頂点シェーダーで動かす(HLSL / Shader Model 6.0)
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


float scaleAt(float t) { float ph = fmod(t, Loop); if (ph < 0.6) return 1.0 - 0.28 * smoothstep(0.0, 0.6, ph); if (ph < 1.8) { float u = (ph - 0.6) / 1.2; return 1.0 + 0.25 * abs(1.0 - 2.0 * u) - 0.53 * max(0.0, 1.0 - u / 0.15); } if (ph < 2.2) { float u = (ph - 1.8) / 0.4; return 1.0 - 0.3 * sin(3.1415926 * u) + 0.25 * max(0.0, 1.0 - u / 0.25); } return 1.0; } float jumpY(float t) { float ph = fmod(t, Loop); if (ph < 0.6 || ph >= 1.8) return 0.0; float u = (ph - 0.6) / 1.2; return 1.1 * 4.0 * u * (1.0 - u); }

VSOut VSMain(VSIn v)
{
    float3 pos = v.pos;
    float mask = (abs(v.pos.x) < 0.31 && v.pos.y > 0.0 && v.pos.y < 1.61 && abs(v.pos.z) < 0.31) ? 1.0 : 0.0;
    float sc = lerp(1.0, scaleAt(Time), mask); pos.y = pos.y * sc + mask * jumpY(Time); pos.x *= lerp(1.0, 1.0 / sqrt(scaleAt(Time)), mask); pos.z *= lerp(1.0, 1.0 / sqrt(scaleAt(Time)), mask); /* 体積を保つ */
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
    float3 baseCol = lerp(float3(0.55, 0.57, 0.60), float3(1.0, 0.69, 0.34), i.mask);
    return float4(baseCol * (0.2 + 0.8 * ndl), 1.0);
}
