// 待機中の呼吸(アイドル)を頂点シェーダーで動かす(HLSL / Shader Model 6.0)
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


float breathAt(float t) { float ph = fmod(t, Loop); if (ph < 1.6) return smoothstep(0.0, 1.6, ph); return 1.0 - smoothstep(1.6, 4.0, ph); }

VSOut VSMain(VSIn v)
{
    float3 pos = v.pos;
    float mask = (abs(v.pos.x) < 0.31 && v.pos.y > 0.0 && v.pos.y < 1.61 && abs(v.pos.z) < 0.31) ? 1.0 : 0.0;
    float b = breathAt(Time) * mask; pos.x *= 1.0 + 0.06 * b; pos.z *= 1.0 + 0.05 * b; pos.y += 0.036 * b * (pos.y / 1.6);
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
